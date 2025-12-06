// ProfilePage.jsx
import React, { useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaArrowLeft } from 'react-icons/fa'
import assets from '../assets/assets'
import { AuthContext } from '../../context/AuthContext'   // if you have this, we'll call updateProfile on it


const STORAGE_KEY = 'my_app_profile' // >>> CHANGE: key used for localStorage persistence

const ProfilePage = () => {
  const { authUser, updateProfile: contextUpdateProfile } = useContext(AuthContext) || {}
  const navigate = useNavigate()

  // local state for form
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [selectedImg, setSelectedImg] = useState(null)    // File object when user picks
  const [profilePicSrc, setProfilePicSrc] = useState(null) // string: base64 or url for preview
  const [saving, setSaving] = useState(false)

  // >>> CHANGE: load saved profile from authUser (if provided) OR from localStorage
  useEffect(() => {
    // prefer authUser from context (if present)
    if (authUser && (authUser.fullName || authUser.bio || authUser.profilePic)) {
      setName(authUser.fullName || '')
      setBio(authUser.bio || '')
      setProfilePicSrc(authUser.profilePic || null)
      return
    }

    // fallback: try to restore from localStorage
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        setName(parsed.fullName || '')
        setBio(parsed.bio || '')
        setProfilePicSrc(parsed.profilePic || null)
      } else {
        // defaults empty
        setName('')
        setBio('')
        setProfilePicSrc(null)
      }
    } catch (err) {
      console.warn('Failed to parse profile from storage', err)
    }
  }, [authUser])

  // preview selected file locally
  useEffect(() => {
    if (!selectedImg) return
    const url = URL.createObjectURL(selectedImg)
    setProfilePicSrc(url)
    // revoke URL on cleanup
    return () => URL.revokeObjectURL(url)
  }, [selectedImg])

  // >>> CHANGE: central save handler that persists to localStorage and context (if available)
  const persistProfileLocally = async ({ profilePic, fullName, bioText }) => {
    const item = {
      profilePic: profilePic || null,
      fullName: fullName || '',
      bio: bioText || ''
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(item))
    } catch (e) {
      console.warn('Could not save profile to localStorage', e)
    }

    // if your AuthContext exposes updateProfile, call it so entire app state updates too
    if (typeof contextUpdateProfile === 'function') {
      try {
        // allow contextUpdateProfile to be async
        await contextUpdateProfile({
          profilePic: profilePic || undefined,
          fullName: fullName,
          bio: bioText
        })
      } catch (err) {
        console.warn('context updateProfile failed', err)
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      // if the user selected an image, convert to base64 and persist
      if (selectedImg) {
        const base64Image = await readFileAsDataURL(selectedImg)
        await persistProfileLocally({ profilePic: base64Image, fullName: name, bioText: bio })
        setProfilePicSrc(base64Image) // show saved image immediately
      } else {
        // no new image selected -> persist current preview / values
        await persistProfileLocally({ profilePic: profilePicSrc, fullName: name, bioText: bio })
      }

      // >>> CHANGE: after successful save, automatically navigate back to home/chat
      navigate('/') // change this route if your chat/home route is different
    } catch (err) {
      console.error('Failed to save profile', err)
      alert('Failed to save profile — check console for details.')
    } finally {
      setSaving(false)
    }
  }

  // small helper to convert File -> base64 string
  const readFileAsDataURL = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = (err) => reject(err)
      reader.readAsDataURL(file)
    })
  }

  // display the original background image/logo behind the page, but toned down and blurred
  // we use inline style to reference the imported asset (assets.logo_icon or background image).
  const bgImage = assets?.background || assets?.logo_icon || '' // if you have a dedicated background asset, set it in assets

  return (
    // >>> CHANGE: full-screen background restored but toned/blurred; box remains readable
    <div
      className="min-h-screen flex items-center justify-center"
      style={{
        backgroundImage: bgImage ? `url(${bgImage})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        // dark overlay so content reads well
        backgroundColor: 'rgba(6,4,15,0.6)'
      }}
    >
      {/* overlay to provide blur + dimming of background while keeping the logo visible */}
      <div
        aria-hidden
        className="absolute inset-0 backdrop-blur-sm"
        style={{ background:
          'linear-gradient(180deg, rgba(13,6,30,0.55), rgba(8,4,12,0.6))'
        }}
      />

      {/* Profile box (keeps previous look) */}
      <div className="relative z-10 w-5/6 max-w-3xl rounded-lg border border-gray-600 overflow-hidden">
        {/* inner dark container with padding */}
        <div className="p-10 bg-gradient-to-b from-[#0f0b14]/80 to-[#1a1220]/80 text-gray-200">
          {/* BACK BUTTON INSIDE BOX (top-left of the box) */}
          <FaArrowLeft
            onClick={() => navigate('/')}
            className="absolute left-6 top-6 text-gray-300 hover:text-white cursor-pointer text-2xl z-20"
          />

          <div className="flex items-center gap-6">
            {/* Form column */}
            <form onSubmit={handleSubmit} className="flex-1 space-y-6">
              <h3 className="text-center text-2xl font-semibold">Profile details</h3>

              <label htmlFor="avatar" className="flex items-center gap-4 cursor-pointer">
                <input
                  id="avatar"
                  type="file"
                  accept=".png,.jpg,.jpeg"
                  onChange={(e) => setSelectedImg(e.target.files?.[0] || null)}
                  hidden
                />

                <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center">
                  {/* small preview or placeholder */}
                  {profilePicSrc ? (
                    <img src={profilePicSrc} alt="profile small" className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gray-400/60" />
                  )}
                </div>

                <span className="text-sm text-gray-300">upload profile picture</span>


              </label>

              <input
                type="text"
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-3 bg-transparent border border-gray-500 rounded-md placeholder:text-gray-400 text-gray-100"
                required
              />

              <textarea
                placeholder="Write profile bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={4}
                className="w-full p-3 bg-transparent border border-gray-500 rounded-md placeholder:text-gray-400 text-gray-100"
                required
              />

              <div>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-3/4 mx-auto block px-6 py-3 rounded-full bg-gradient-to-r from-purple-400 to-violet-600 text-white"
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>

            {/* Large profile visual on right side */}
            <div className="w-44 h-44 flex-shrink-0 rounded-full bg-gradient-to-b from-purple-400/90 to-violet-700/90 flex items-center justify-center">
              <img
                src={profilePicSrc || assets.logo_icon}
                alt="big profile"
                className="w-36 h-36 rounded-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage
