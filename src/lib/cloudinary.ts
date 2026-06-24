import { v2 as cloudinary } from 'cloudinary'
import path from 'path'
import fs from 'fs'

if (process.env.CLOUDINARY_URL) {
  cloudinary.config({ secure: true })
}

export async function uploadImage(
  buffer: Buffer,
  filename: string,
  folder = 'streetwear-shop',
): Promise<string> {
  if (process.env.CLOUDINARY_URL) {
    const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream({ folder, resource_type: 'image' }, (error, result) => {
          if (error || !result) return reject(error)
          resolve(result)
        })
        .end(buffer)
    })
    return result.secure_url
  }

  // Local fallback for dev
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })

  const ext = filename.split('.').pop() ?? 'jpg'
  const name = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
  const filePath = path.join(uploadsDir, name)
  fs.writeFileSync(filePath, buffer)

  return `/uploads/${name}`
}
