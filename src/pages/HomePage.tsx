import { useMemo, useState, type ChangeEvent } from 'react'
import './HomePage.css'

type UserProfile = {
  name: string
  email: string
  userType?: string
}

type HomePageProps = {
  user: UserProfile
  onLogout: () => void
}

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
  const avatarSrc = uploadedAvatar ?? defaultAvatar

  const handlePictureUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedAvatar(reader.result)
      }
    }
    reader.readAsDataURL(file)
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
