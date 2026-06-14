import { useMemo, useState, type ChangeEvent } from 'react'
import './HomePage.css'

type UserProfile = {
  id?: string
  name: string
  email: string
  userType?: string
  profilePictureUrl?: string
}

type HomePageProps = {
  user: UserProfile
  onLogout: () => void
}

type UploadMediaResponse = {
  success?: boolean
  message?: string
  data?: {
    blobName?: string
    containerName?: string
    accessUrl?: string
    url?: string
  }
}

type UpdateProfilePictureResponse = {
  success?: boolean
  message?: string
  data?: {
    accessUrl?: string
    url?: string
  }
}

const MEDIA_UPLOAD_PATH = '/api/media-upload'
const PROFILE_PICTURE_UPDATE_PATH = '/api/users/profile-picture'

function buildDefaultAvatar(name: string): string {
  const trimmed = name.trim()
  const chunks = trimmed.split(/\s+/).filter(Boolean)
  const initials = chunks.slice(0, 2).map((chunk) => chunk[0]?.toUpperCase() ?? '').join('') || 'U'
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0f4ca3" offset="0"/><stop stop-color="#0b7392" offset="1"/></linearGradient></defs><rect width="240" height="240" fill="url(#g)" rx="32"/><text x="120" y="136" fill="white" text-anchor="middle" font-family="Manrope, Segoe UI, sans-serif" font-size="82" font-weight="700">${initials}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

function HomePage({ user, onLogout }: HomePageProps) {
  const [uploadedAvatar, setUploadedAvatar] = useState<string | null>(null)

  const defaultAvatar = useMemo(() => buildDefaultAvatar(user.name || user.email), [user.name, user.email])
  const avatarSrc = uploadedAvatar ?? user.profilePictureUrl ?? defaultAvatar

  const handlePictureUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined

      if (!baseUrl) {
        throw new Error('Missing VITE_API_BASE_URL')
      }

      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(`${baseUrl}${MEDIA_UPLOAD_PATH}`, {
        method: 'POST',
        body: formData,
      })

      const data = (await response.json()) as UploadMediaResponse
      console.log('Media upload response:', data)

      if (!response.ok || !data.success) {
        throw new Error(data.message ?? `Upload failed with status ${response.status}`)
      }

      const blobName = data.data?.blobName
      const containerName = data.data?.containerName
      const userId = user.id

      if (!userId) {
        throw new Error('Missing user id in profile data')
      }

      if (!blobName || !containerName) {
        throw new Error('Upload response missing blobName or containerName')
      }

      const updateResponse = await fetch(`${baseUrl}${PROFILE_PICTURE_UPDATE_PATH}/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          blobName,
          containerName,
        }),
      })

      const updateData = (await updateResponse.json()) as UpdateProfilePictureResponse
      console.log('Profile picture update response:', updateData)

      if (!updateResponse.ok || !updateData.success) {
        throw new Error(
          updateData.message ?? `Profile update failed with status ${updateResponse.status}`
        )
      }

      const uploadedUrl =
        updateData.data?.accessUrl ??
        updateData.data?.url ??
        data.data?.accessUrl ??
        data.data?.url
      if (uploadedUrl) {
        setUploadedAvatar(uploadedUrl)
      }
    } catch (error) {
      console.error('Profile picture upload failed:', error)
    }
  }

  return (
    <main className="home-shell">
      <section className="home-card" aria-label="User profile">
        <header className="home-header">
          <div>
            <p className="home-eyebrow">Home Page</p>
            <h1>Welcome, {user.name}</h1>
          </div>
          <button type="button" className="logout-btn" onClick={onLogout}>
            Log out
          </button>
        </header>

        <div className="profile-layout">
          <div className="profile-image-wrap">
            <img src={avatarSrc} alt="Profile" className="profile-image" />
            <label htmlFor="profile-upload" className="upload-btn">
              Upload new picture
            </label>
            <input
              id="profile-upload"
              type="file"
              accept="image/*"
              className="file-input"
              onChange={handlePictureUpload}
            />
          </div>

          <div className="profile-details">
            <h2>Profile Details</h2>
            <p className="detail-row">
              <span>Name</span>
              <strong>{user.name}</strong>
            </p>
            <p className="detail-row">
              <span>Email</span>
              <strong>{user.email}</strong>
            </p>
            <p className="detail-row">
              <span>User type</span>
              <strong>{user.userType ?? 'Standard user'}</strong>
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}

export default HomePage
