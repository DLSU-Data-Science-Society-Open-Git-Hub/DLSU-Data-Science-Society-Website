"use client";

import React, {useState, useEffect} from "react";
import {useRouter} from "next/navigation";
import "../../../src/styles/admin-css/manage-users.css";

function ManageUsers(){
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const router = useRouter();

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await fetch('http://localhost:5000/api/users');
            if (!response.ok) {
                throw new Error('Failed to fetch users');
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

    const handleDelete = async (userId) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                const response = await fetch(`http://localhost:5000/api/users/${userId}`, {
                    method: 'DELETE',
                });
                
                if (response.ok) {
                    setUsers(users.filter(user => user._id !== userId));
                    alert('User deleted successfully');
                } else {
                    throw new Error('Failed to delete user');
                }
            } catch (err) {
                console.error('Error deleting user:', err);
                alert('Error deleting user');
            }
        }
    };

    const handleUpdate = (userId) => {
        router.push(`/admin/manage-users/update-users/${userId}`);
    };

    const handleAddUser = () => {
        router.push('/admin/manage-users/add-users');
    };

    return (
        <>  
            <div className="container-manage-users">
                <div className="header">
                    <h1 className="manage-users-title">MANAGE USERS</h1>
                    <a href="/admin"><button className="back-button">Back</button></a>
                </div>
                <div className="body">
                    <button 
                        className="add-users-button"
                        onClick={handleAddUser}
                    >
                        Add Users
                    </button>
                    
                    {loading && <div className="loading">Loading users...</div>}
                    
                    {error && <div className="error-message">Error: {error}</div>}
                    
                    <div className="users-table-container">
                        {!loading && !error && users.length === 0 ? (
                            <div className="no-users">No users found.</div>
                        ) : (
                            <table className="users-table">
                                <thead>
                                    <tr>
                                        <th>Email</th>
                                        <th>Role</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((user) => (
                                        <tr key={user._id} className="user-row">
                                            <td>{user.email}</td>
                                            <td>{user.role}</td>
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
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

export default ManageUsers;