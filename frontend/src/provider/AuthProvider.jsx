import { useContext, createContext, useState, useEffect, useLayoutEffect, useMemo } from "react";
import { useNavigate } from "react-router";
import { jwtDecode } from "jwt-decode";
import { instance, postData, putData, endpoints } from "../api/apiCalls";
import { ROLES } from "../constants/constants";
import { AuthContext } from "./AuthContext";
import { EXPIRED_JWT_STATUS } from "../constants/constants";


const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(() => {
        const saved = localStorage.getItem("csomagkezelo_token") || "";
        if (saved) instance.defaults.headers.common["Authorization"] = `Bearer ${saved}`;
        return saved;
    });
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem("csomagkezelo_token");
        if (!saved) return { role: ROLES.GUEST };
        try {
            return jwtDecode(saved);
        } catch {
            return { role: ROLES.GUEST };
        }
    });
    const [alert, setAlert] = useState();
    const navigate = useNavigate();

    const { isAdmin, isCourier, isCustomer, isWarehouseOperator, isAuthenticated } = useMemo(() => ({
        isAdmin: user?.role === ROLES.ADMIN,
        isCourier: user?.role === ROLES.COURIER,
        isCustomer: user?.role === ROLES.CUSTOMER,
        isWarehouseOperator: user?.role === ROLES.WAREHOUSE_OPERATOR,
        isAuthenticated: !!token
    }), [user, token]);

    const decodeToken = (_token) => {
        try {
            const decoded = jwtDecode(_token);
            setUser(decoded);
            return decoded;
        } catch (error) {
            logOut();
            setAlert({ message: "Érvénytelen munkamenet!", severity: "error" });
        }
    };

    const setupSession = (activeToken) => {
        setToken(activeToken);
        localStorage.setItem("csomagkezelo_token", activeToken);
        instance.defaults.headers.common["Authorization"] = `Bearer ${activeToken}`;
        decodeToken(activeToken);
    };

    const logIn = (username, password) => {
        postData(endpoints.loginUser, { username, password })
            .then(data => {
                setupSession(data.token);
                setAlert({ message: "Sikeres bejelentkezés!", severity: "success" });
            })
            .catch(error => setAlert({ message: error.message || "Hiba a bejelentkezés során!", severity: "error" }));
    };

    const register = (formData) => {
        postData(endpoints.registerUser, formData)
            .then(() => {
                setAlert({ message: "Sikeres regisztráció!", severity: "success" });
                navigate("/#belepes");
            })
            .catch(e => setAlert({ message: e.message || "Hiba a regisztráció során!", severity: "error" }));
    };

    const updateUser = (formData) =>
        putData(`${endpoints.updateUser}/${user.userId}`, formData)
            .then(updatedUser => {
                setUser(prev => ({ ...prev, ...updatedUser }));
                setAlert({ message: "Profil sikeresen frissítve!", severity: "success" });
                return true;
            })
            .catch(error => {
                setAlert({ message: error.message || "Hiba a frissítés során!", severity: "error" });
                return false;
            });

    const logOut = () => {
        setToken("");
        localStorage.removeItem("csomagkezelo_token");
        delete instance.defaults.headers.common["Authorization"];
        setAlert({ message: "Sikeres kijelentkezés!", severity: "info" });
        setUser({ role: ROLES.GUEST });
        navigate("/");
    };

    const expireSession = () => {
        setToken("");
        localStorage.removeItem("csomagkezelo_token");
        delete instance.defaults.headers.common["Authorization"];
        setUser({ role: ROLES.GUEST });
        setAlert({ message: "A munkamenet lejárt, jelentkezz be újra!", severity: "warning" });
        navigate("/#belepes");
    };

    useLayoutEffect(() => {
        const interceptorId = instance.interceptors.response.use(
            (response) => response,
            (error) => {
                if (error.response?.status === EXPIRED_JWT_STATUS) {
                    expireSession();
                }
                return Promise.reject(error);
            }
        );
        return () => instance.interceptors.response.eject(interceptorId);
    }, []);

    useEffect(() => {
        if (token) {
            setupSession(token);
        }
        // eslint-disable-next-line 
    }, []);

    return (
        <AuthContext.Provider value={{
            token, user,
            isAdmin, isCourier, isCustomer, isWarehouseOperator, isAuthenticated,
            logIn, logOut, register, updateUser,
            alert, setAlert
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthProvider;
export const useAuth = () => useContext(AuthContext);