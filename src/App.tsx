import { useEffect, useState, type FormEvent } from 'react'
import './App.css'
import HomePage from './pages/HomePage'

type LoginPageDetails = {
  header1: string
  header2: string
  subHeader: string
  tags: string[]
}

type UserProfile = {
  name: string
  email: string
  userType?: string
  id?: string
  profilePictureUrl?: string
}

type LoginResponse = {
  success: boolean
  message?: string
  data?: {
    name?: string
    email?: string
    userType?: string
    id?: string
    _rid?: string
    _self?: string
    _etag?: string
    _attachments?: string
    _ts?: string
    profilePicture?:{
      expiresInMinutes: string
      blobName: string
      containerName: string
      updateAt: string
    }
  }
}

type MediaAccessUrlResponse = {
  success?: boolean
  message?: string
  data?: {
    accessUrl?: string
    url?: string
    containerName?: string
    blobName?: string
  }
}

const API_PATH = '/api/loginPageDetails'
const PROFILE_PICTURE_API_PATH = '/api/media-access-url'

function App() {
  const [loginPageDetails, setLoginPageDetails] = useState<LoginPageDetails | null>(null)
  const [email, setEmail] = useState('')
  const [authError, setAuthError] = useState<string | null>(null)
  const [isAuthenticating, setIsAuthenticating] = useState(false)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchLoginPageDetails = async () => {
      try {
        const baseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined

        if (!baseUrl) {
          throw new Error('Missing VITE_API_BASE_URL')
        }

        const response = await fetch(`${baseUrl}${API_PATH}`)

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`)
        }

        const data = (await response.json()) as LoginPageDetails
        setLoginPageDetails(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load login page details')
      } finally {
        setIsLoading(false)
      }
    }

    void fetchLoginPageDetails()
  }, [])

  const header1 = loginPageDetails?.header1 ?? 'Welcome back.'
  const header2 = loginPageDetails?.header2 ?? 'Sign in'
  const subHeader =
    loginPageDetails?.subHeader ??
    'Use your work email to access your account.'
  const tags = loginPageDetails?.tags ?? ['Realtime updates', 'Encrypted sessions', 'Team dashboards']

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAuthError(null)
    setIsAuthenticating(true)

    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined

      if (!baseUrl) {
        throw new Error('Missing VITE_API_BASE_URL')
      }

      const response = await fetch(`${baseUrl}/api/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })

      const data = (await response.json()) as LoginResponse

      if (!response.ok || !data.success || !data.data) {
        throw new Error(data.message ?? `Login failed with status ${response.status}`)
      }

      const resolvedName = data.data.name ?? email.split('@')[0] ?? 'User'
      const resolvedEmail = data.data.email ?? email
      let profilePictureUrl: string | undefined

      if (data.data.profilePicture) {
        const { blobName, containerName } = data.data.profilePicture

        if (blobName && containerName) {
          const query = new URLSearchParams({
            blobName,
            containerName,
          })

          const profilePictureResponse = await fetch(
            `${baseUrl}${PROFILE_PICTURE_API_PATH}?${query.toString()}`
          )

          const profilePictureData =
            (await profilePictureResponse.json()) as MediaAccessUrlResponse

          if (!profilePictureResponse.ok || !profilePictureData.success) {
            throw new Error(
              profilePictureData.message ??
                `Profile picture request failed with status ${profilePictureResponse.status}`
            )
          }

          console.log(profilePictureData);
          
          profilePictureUrl =
            profilePictureData.data?.accessUrl ?? profilePictureData.data?.url
        }
      }

      setUserProfile({
        name: resolvedName,
        email: resolvedEmail,
        userType: data.data.userType,
        id: data.data.id,
        profilePictureUrl,
      })
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Failed to login')
    } finally {
      setIsAuthenticating(false)
    }
  }

  if (userProfile) {
    return (
      <HomePage
        user={userProfile}
        onLogout={() => {
          setUserProfile(null)
          setAuthError(null)
        }}
      />
    )
  }

  return (
    <main className="login-shell">
      <section className="brand-panel" aria-label="Brand intro">
        <p className="eyebrow">Northstar Workspace</p>
        <h1>{header1}</h1>
        <p className="brand-copy">{subHeader}</p>
        <div className="brand-pills" aria-hidden="true">
          {tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      </section>

      <section className="form-panel" aria-label="Sign in form">
        <form className="login-card" onSubmit={handleLogin}>
          <h2>{header2}</h2>
          <p className="form-subtitle">{subHeader}</p>

          {isLoading && <p className="status-info">Loading page details...</p>}
          {error && !isLoading && <p className="status-error">{error}</p>}
          {authError && <p className="status-error">{authError}</p>}

          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="you@company.com"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />

          <div className="form-row">
            <label className="checkbox-wrap" htmlFor="remember">
              <input id="remember" name="remember" type="checkbox" />
              <span>Remember me</span>
            </label>
          </div>

          <button type="submit" className="sign-in-btn" disabled={isAuthenticating}>
            {isAuthenticating ? 'Signing in...' : 'Continue'}
          </button>

          <p className="signup-row">
            New to Northstar? <a href="#">Create an account</a>
          </p>
        </form>
      </section>
    </main>
  )
}

export default App