import { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(JSON.parse(localStorage.getItem("user")) || null);
    const [loading, setLoading] = useState(false);

    // Configure axios defaults
    axios.defaults.baseURL = 'http://localhost:5000/api';
    axios.defaults.withCredentials = true;

    useEffect(() => {
        localStorage.setItem("user", JSON.stringify(currentUser));
    }, [currentUser]);

    const login = async (inputs) => {
        setLoading(true);
        try {
            const res = await axios.post("/auth/login", inputs);
            setCurrentUser(res.data);
            toast.success("Login successful!");
            return true;
        } catch (err) {
            toast.error(err.response?.data?.message || "Login failed");
            return false;
        } finally {
            setLoading(false);
        }
    };

    const register = async (inputs) => {
        setLoading(true);
        try {
            await axios.post("/auth/register", inputs);
            toast.success("Registration successful! Please login.");
            return true;
        } catch (err) {
            toast.error(err.response?.data?.message || "Registration failed");
            return false;
        } finally {
            setLoading(false);
        }
    };

    const logout = async () => {
        try {
            await axios.post("/auth/logout");
            setCurrentUser(null);
            toast.success("Logged out");
        } catch (err) {
            console.log(err);
        }
    };

    return (
        <AuthContext.Provider value={{ currentUser, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
