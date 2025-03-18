import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import Login from './components/Login';
import Orders from './components/Orders';
import Dashboard from './components/Dashboard';
import UserProfile from './components/UserProfile';
import Notifications from './components/Notification';
import Reports from './components/Reports';
import Settings from './components/Settings';
import UserManagement from './components/UserManagement';
import CompletedOrders from './components/CompletedOrders';
import { useDispatch, useSelector } from 'react-redux';
import { setisLoggedIn, setUserData } from './Reducer';

function App() {
    const dispatch = useDispatch();
    const isLoggedIn = useSelector((state) => state.gl_variables.isLoggedIn);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkSession = async () => {
            const accessToken = localStorage.getItem('accessToken');
            if (!accessToken) {
                dispatch(setisLoggedIn(false));
                dispatch(setUserData(null));
                setLoading(false);
                return;
            }

            try {
                //const response = await fetch('https://belsordersmanagementcentre-ruodd.ondigitalocean.app/servers/verify_session/', {
                const response = await fetch('https://orders.calabash.online/servers/verify_session/', {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${accessToken}`
                    }
                });

                if (response.ok) {
                    const data = await response.json();
                    dispatch(setisLoggedIn(true));
                    dispatch(setUserData(data.user));
                } else {
                    // Token is invalid, try refresh
                    const refreshToken = localStorage.getItem('refreshToken');
                    if (refreshToken) {
                        try {
                            const refreshResponse = await fetch('https://orders.calabash.online/servers/token/refresh/', {
                            //const refreshResponse = await fetch('https://belsordersmanagementcentre-ruodd.ondigitalocean.app/servers/token/refresh/', {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                },
                                body: JSON.stringify({
                                    refresh: refreshToken
                                })
                            });

                            if (refreshResponse.ok) {
                                const refreshData = await refreshResponse.json();
                                localStorage.setItem('accessToken', refreshData.access);
                                // Retry session check with new token
                                checkSession();
                                return;
                            }
                        } catch (error) {
                            console.error('Token refresh failed:', error);
                        }
                    }
                    
                    // If refresh failed or no refresh token, clear everything
                    localStorage.removeItem('accessToken');
                    localStorage.removeItem('refreshToken');
                    dispatch(setisLoggedIn(false));
                    dispatch(setUserData(null));
                }
            } catch (error) {
                console.error('Session check error:', error);
                dispatch(setisLoggedIn(false));
                dispatch(setUserData(null));
            } finally {
                setLoading(false);
            }
        };

        checkSession();
    }, [dispatch]);

    if (loading) {
        return <div>Loading...</div>;
    }

    return (
        <Router>
            <Routes>
                <Route 
                    path="/" 
                    element={
                        isLoggedIn ? (
                            <Navigate to="/orders" replace />
                        ) : (
                            <Navigate to="/authentication" replace />
                        )
                    } 
                />
                <Route 
                    path="/authentication" 
                    element={
                        isLoggedIn ? (
                            <Navigate to="/orders" replace />
                        ) : (
                            <Login />
                        )
                    } 
                />
                
                {/* Protected routes */}
                <Route element={<ProtectedRoute isLoggedIn={isLoggedIn}><AppLayout /></ProtectedRoute>}>
                    <Route path="/orders" element={<Orders />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/profile" element={<UserProfile />} />
                    <Route path="/notifications" element={<Notifications />} />
                    <Route path="/reports" element={<Reports />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="/user-management" element={<UserManagement />} />
                    <Route path="/completed-orders" element={<CompletedOrders />} />
                </Route>
            </Routes>
        </Router>
    );
}

const ProtectedRoute = ({ children, isLoggedIn }) => {
    return isLoggedIn ? children : <Navigate to="/authentication" replace />;
};

export default App;
