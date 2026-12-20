import { useEffect, useRef, useState } from 'react'

import { useTheme } from '../hooks/useTheme'

export default function ProfileMenu({ displayName, initials, onLogout, onDeleteAccount, dropUp = false, showThemeToggle = false }) {
  const [open, setOpen] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteInput, setDeleteInput] = useState('')
  const [deleteError, setDeleteError] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const menuRef = useRef(null)
  const { isDark, toggleTheme } = useTheme()

  useEffect(() => {
    function handlePointer(event) {
      if (!menuRef.current?.contains(event.target) && !document.querySelector('.delete-modal-overlay')?.contains(event.target)) {
        setOpen(false)
      }
    }

    function handleEscape(event) {
      if (event.key === 'Escape') {
        if (showDeleteModal) {
          setShowDeleteModal(false)
          setDeleteInput('')
          setDeleteError(null)
        } else {
          setOpen(false)
        }
      }
    }

    document.addEventListener('mousedown', handlePointer)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handlePointer)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [showDeleteModal])

  return (
    <div className="profile-menu" ref={menuRef}>
      <button
        className={`profile-trigger ${open ? 'open' : ''}`}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
      >
        <span className="user-name">{displayName}</span>
        <div className="avatar">{initials}</div>
      </button>

      {open && (
        <div className={`profile-dropdown ${dropUp ? 'drop-up' : ''}`}>
          {showThemeToggle && (
            <button className="profile-dropdown-item profile-theme-item" type="button" onClick={toggleTheme}>
              {isDark ? (
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <circle cx="10" cy="10" r="3.5" />
                  <path d="M10 2.5v2M10 15.5v2M17.5 10h-2M4.5 10h-2M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4M15.3 15.3l-1.4-1.4M6.1 6.1L4.7 4.7" strokeLinecap="round" />
                </svg>
              ) : (
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M16.5 12.8A7 7 0 0 1 7.2 3.5 7 7 0 1 0 16.5 12.8Z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
              {isDark ? 'Light mode' : 'Dark mode'}
            </button>
          )}
          <button className="profile-dropdown-item" type="button" onClick={onLogout}>
            Log out
          </button>
          {onDeleteAccount && (
            <button
              className="profile-dropdown-item profile-delete-item"
              type="button"
              onClick={() => { setDeleteError(null); setDeleteInput(''); setShowDeleteModal(true); setOpen(false) }}
            >
              Delete account
            </button>
          )}
        </div>
      )}

      {showDeleteModal && (
        <div className="delete-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) { setShowDeleteModal(false); setDeleteInput(''); setDeleteError(null) } }}>
          <div className="delete-modal">
            <h3 className="delete-modal-title">Delete your account?</h3>
            <p className="delete-modal-desc">
              This will permanently erase all your data, including courses, grades, chat history, and ACORN imports. This action cannot be undone.
            </p>
            <label className="delete-modal-label" htmlFor="delete-confirm-input">
              Type <strong>DELETE</strong> to confirm
            </label>
            <input
              id="delete-confirm-input"
              className="delete-modal-input"
              type="text"
              value={deleteInput}
              onChange={(e) => setDeleteInput(e.target.value)}
              placeholder="DELETE"
              autoComplete="off"
              autoFocus
            />
            {deleteError && <p className="delete-modal-error">{deleteError}</p>}
            <div className="delete-modal-actions">
              <button
                type="button"
                className="btn-cancel"
                onClick={() => { setShowDeleteModal(false); setDeleteInput(''); setDeleteError(null) }}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-delete-confirm"
                disabled={deleteInput !== 'DELETE' || deleting}
                onClick={async () => {
                  setDeleting(true)
                  setDeleteError(null)
                  try {
                    await onDeleteAccount()
                    setShowDeleteModal(false)
                  } catch (_err) {
                    setDeleteError('Failed to delete account. Please try again.')
                  } finally {
                    setDeleting(false)
                  }
                }}
              >
                {deleting ? 'Deleting...' : 'Delete my account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
