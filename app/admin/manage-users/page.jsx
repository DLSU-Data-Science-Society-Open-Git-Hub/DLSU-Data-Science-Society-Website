"use client";

import React, {useState, useEffect} from "react";
import {useRouter} from "next/navigation";
import "../../../src/styles/admin-css/manage-users.css";
import { MANAGE_ROLES, EXECUTIVE_BOARD_ROLES, OFFICER_ROLES } from "@/lib/roles";

function ManageUsers(){
    const router = useRouter();
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState(null);
    const [users, setUsers] = useState([]);
    const [error, setError] = useState(null);

    const fetchUsers = async () => {
        try {
            const response = await fetch('/api/users', {
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                }
            });
            
            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Authentication required');
                } else if (response.status === 403) {
                    throw new Error('Insufficient permissions');
                } else {
                    throw new Error('Failed to fetch users');
                }
            }
            const data = await response.json();
            setUsers(data);
            setError(null);
        } 
        catch (err) {
            setError(err.message);
            console.error('Error fetching users:', err);
        } 
        finally {
            setLoading(false);
        }
    };

    const checkAuth = async () => {
        try {
            const response = await fetch('/api/auth/me', {
                credentials: 'include',
            });

            if (response.ok) {
                const data = await response.json();
                setIsAuthenticated(true);
                setUserRole(data.user.role);

                // Everyone who is logged in can VIEW this page.
                // Add/Update/Delete actions are separately gated by
                // MANAGE_ROLES further down, both in the UI and on the API.
                await fetchUsers();
            } else {
                router.push('/');
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            router.push('/');
        }
    };

    useEffect(() => {
        checkAuth();
    }, []);

    const handleLogout = async () => {
        try {
            await fetch('/logout', {
                method: 'POST',
                credentials: 'include',
            });
            router.push('/');
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    const handleDelete = async (userId) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                const response = await fetch(`/api/users/${userId}`, {
                    method: 'DELETE',
                    credentials: 'include',
                });
                
                if (response.ok) {
                    setUsers(users.filter(user => user._id !== userId));
                    alert('User deleted successfully');
                } else {
                    const error = await response.json();
                    throw new Error(error.message || 'Failed to delete user');
                }
            } catch (err) {
                console.error('Error deleting user:', err);
                alert('Error deleting user: ' + err.message);
            }
        }
    };

    const handleUpdate = (userId) => {
        router.push(`/admin/manage-users/update-users/${userId}`);
    };

    const handleAddUser = () => {
        router.push('/admin/manage-users/add-users');
    };

    // Helper function to format role for display
    const formatRole = (role) => {
        return role.split(' ').map(word => 
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
    };

    const canManage = MANAGE_ROLES.includes(userRole);

    // Filter users by role categories
    let executiveBoardUsers = users.filter(user => 
        EXECUTIVE_BOARD_ROLES.includes(user.role)
    );

    let officerUsers = users.filter(user => 
        OFFICER_ROLES.includes(user.role)
    );

    // Sort users by role for consistent display
    const sortByRole = (a, b) => {
        const roleOrder = [...EXECUTIVE_BOARD_ROLES, ...OFFICER_ROLES];
        return roleOrder.indexOf(a.role) - roleOrder.indexOf(b.role);
    };

    if (loading) {
        return (
            <div style={{
                height: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
            }}>
                <p>Loading users...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    return (
        <>  
            <div className="container-manage-users">
                <div className="header">
                    <h1 className="manage-users-title">MANAGE USERS</h1>
                    <a href="/admin"><button className="back-button">Back</button></a>
                </div>
                <div className="body">
                    {canManage && (
                        <button 
                            className="add-users-button"
                            onClick={handleAddUser}
                        >
                            Add User
                        </button>
                    )}
                    
                    {error && <div className="error-message">Error: {error}</div>}
                    
                    {/* Executive Board Table */}
                    {executiveBoardUsers.length > 0 && (
                        <div className="users-table-section">
                            <h2 className="table-title">Executive Board</h2>
                            <div className="users-table-container">
                                <table className="users-table">
                                    <thead>
                                        <tr>
                                            <th>Email</th>
                                            <th>Role</th>
                                            {canManage && <th>Actions</th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {executiveBoardUsers.sort(sortByRole).map((user) => (
                                            <tr key={user._id} className="user-row">
                                                <td>{user.email}</td>
                                                <td>{formatRole(user.role)}</td>
                                                {canManage && (
                                                    <td className="actions-cell">
                                                        <button 
                                                            className="update-users-button"
                                                            onClick={() => handleUpdate(user._id)}
                                                        >
                                                            Update
                                                        </button>
                                                        <button 
                                                            className="delete-users-button"
                                                            onClick={() => handleDelete(user._id)}
                                                        >
                                                            Delete
                                                        </button>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Officers Table */}
                    {officerUsers.length > 0 && (
                        <div className="users-table-section">
                            <h2 className="table-title">Officers</h2>
                            <div className="users-table-container">
                                <table className="users-table">
                                    <thead>
                                        <tr>
                                            <th>Email</th>
                                            <th>Role</th>
                                            {canManage && <th>Actions</th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {officerUsers.sort(sortByRole).map((user) => (
                                            <tr key={user._id} className="user-row">
                                                <td>{user.email}</td>
                                                <td>{formatRole(user.role)}</td>
                                                {canManage && (
                                                    <td className="actions-cell">
                                                        <button 
                                                            className="update-users-button"
                                                            onClick={() => handleUpdate(user._id)}
                                                        >
                                                            Update
                                                        </button>
                                                        <button 
                                                            className="delete-users-button"
                                                            onClick={() => handleDelete(user._id)}
                                                        >
                                                            Delete
                                                        </button>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {!error && users.length === 0 && (
                        <div className="no-users">No users found.</div>
                    )}
                </div>
            </div>
        </>
    );
}

export default ManageUsers;