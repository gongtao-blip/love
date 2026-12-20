'use client'

import { useState, useRef, useCallback } from 'react'
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase'

interface PhotoUploadProps {
  onPhotosAdded: (photos: string[]) => void
}

function compressImage(file: File, maxWidth: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      const canvas = document.createElement('canvas')
      const scale = Math.min(maxWidth / img.width, 1)
      canvas.width = img.width * scale
      canvas.height = img.height * scale
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('Canvas context unavailable'))
        return
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob)
          else reject(new Error('Image compression failed'))
        },
        'image/jpeg',
        0.8
      )
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Image load failed'))
    }
    img.src = url
  })
}

export function PhotoUpload({ onPhotosAdded }: PhotoUploadProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [previews, setPreviews] = useState<string[]>([])
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    setSelectedFiles(files)
    setError(null)

    const previewUrls = files.map((f) => URL.createObjectURL(f))
    setPreviews(previewUrls)
  }, [])

  const handleUpload = useCallback(async () => {
    if (selectedFiles.length === 0) return
    setUploading(true)
    setError(null)

    try {
      const photoUrls: string[] = []

      if (isSupabaseConfigured()) {
        const supabase = getSupabaseClient()
        if (!supabase) throw new Error('Supabase unavailable')

        for (const file of selectedFiles) {
          const blob = await compressImage(file, 800)
          const fileName = `photo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`
          const { data, error: uploadError } = await supabase.storage
            .from('love-photos')
            .upload(fileName, blob, { contentType: 'image/jpeg' })

          if (uploadError) throw uploadError

          const { data: urlData } = supabase.storage
            .from('love-photos')
            .getPublicUrl(data.path)

          photoUrls.push(urlData.publicUrl)
        }
      } else {
        for (const file of selectedFiles) {
          const url = URL.createObjectURL(file)
          photoUrls.push(url)
        }
      }

      onPhotosAdded(photoUrls)
      setIsOpen(false)
      setPreviews([])
      setSelectedFiles([])
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Upload failed'
      setError(message)
    } finally {
      setUploading(false)
    }
  }, [selectedFiles, onPhotosAdded])

  const handleClose = useCallback(() => {
    previews.forEach((url) => URL.revokeObjectURL(url))
    setIsOpen(false)
    setPreviews([])
    setSelectedFiles([])
    setError(null)
  }, [previews])

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full flex items-center justify-center text-2xl text-white"
        style={{
          zIndex: 200,
          background: 'linear-gradient(135deg, #FF69B4, #FF1493)',
          boxShadow: '0 4px 20px rgba(255, 20, 147, 0.4)',
          border: 'none',
        }}
        aria-label="Upload photos"
      >
        +
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 flex items-center justify-center p-6"
          style={{ zIndex: 400, background: 'rgba(0, 0, 0, 0.4)', backdropFilter: 'blur(8px)' }}
          onClick={handleClose}
        >
          <div
            className="w-full max-w-sm rounded-2xl p-6"
            style={{ background: 'rgba(255, 255, 255, 0.95)', boxShadow: '0 8px 32px rgba(0,0,0,0.15)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-medium mb-4 text-center" style={{ color: '#FF69B4' }}>
              上传照片
            </h3>

            {!isSupabaseConfigured() && (
              <p className="text-xs text-center mb-3" style={{ color: '#999' }}>
                Supabase 未配置，照片将在刷新后消失
              </p>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFileSelect}
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-3 rounded-xl text-center border-2 border-dashed mb-4"
              style={{ borderColor: '#FFB7C5', color: '#FF69B4' }}
            >
              选择照片
            </button>

            {previews.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mb-4">
                {previews.map((url, i) => (
                  <div key={i} className="aspect-square rounded-lg overflow-hidden">
                    <img src={url} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}

            {error && <p className="text-xs text-center mb-3 text-red-500">{error}</p>}

            <div className="flex gap-3">
              <button
                onClick={handleClose}
                className="flex-1 py-2.5 rounded-xl text-sm"
                style={{ background: '#f0f0f0', color: '#666' }}
              >
                取消
              </button>
              <button
                onClick={handleUpload}
                disabled={uploading || selectedFiles.length === 0}
                className="flex-1 py-2.5 rounded-xl text-sm text-white"
                style={{
                  background: uploading ? '#ccc' : 'linear-gradient(135deg, #FF69B4, #FF1493)',
                  opacity: selectedFiles.length === 0 ? 0.5 : 1,
                }}
              >
                {uploading ? '上传中...' : '上传'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
