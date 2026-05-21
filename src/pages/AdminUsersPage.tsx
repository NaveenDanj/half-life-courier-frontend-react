import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { getAllUsers, updateUserRole, clearUsersError } from '../features/users/usersSlice'
import type { User } from '../types'

export function AdminUsersPage() {
  const dispatch = useAppDispatch()
  const session = useAppSelector((state) => state.auth.session)
  const { items: users, listStatus, updateStatus, error } = useAppSelector((state) => state.users)

  useEffect(() => {
    void dispatch(getAllUsers())
  }, [dispatch])

  const handleToggleRole = (user: User) => {
    void dispatch(updateUserRole({ id: user.id, isAdmin: !user.isAdmin }))
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
          <p className="mt-2 text-gray-600">Manage user roles and permissions</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {listStatus === 'loading' && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Loading users...</p>
          </div>
        )}

        {/* Users Table */}
        {listStatus === 'succeeded' && users.length > 0 && (
          <div className="overflow-x-auto bg-white rounded-lg shadow">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Address
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {user.name || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {user.address || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          user.isAdmin
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {user.isAdmin ? 'Admin' : 'User'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                      {user.id === session?.user.id ? (
                        <span className="text-gray-500 text-xs italic">You (Cannot change)</span>
                      ) : (
                        <button
                          onClick={() => handleToggleRole(user)}
                          disabled={updateStatus === 'loading'}
                          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                            user.isAdmin
                              ? 'bg-red-100 text-red-700 hover:bg-red-200 disabled:opacity-50'
                              : 'bg-green-100 text-green-700 hover:bg-green-200 disabled:opacity-50'
                          }`}
                        >
                          {updateStatus === 'loading' ? 'Updating...' : user.isAdmin ? 'Demote to User' : 'Promote to Admin'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Empty State */}
        {listStatus === 'succeeded' && users.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-600">No users found</p>
          </div>
        )}
      </div>
    </div>
  )
}
