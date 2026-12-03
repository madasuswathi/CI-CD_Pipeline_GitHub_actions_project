// Shared FarmFresh authentication and token-expiration handling.

function clearFarmFreshSession(message) {
    localStorage.removeItem("farmfresh_token");
    localStorage.removeItem("farmfresh_user");
    if (message) sessionStorage.setItem("farmfresh_auth_message", message);
}

function getAuthToken() {
    const token = localStorage.getItem("farmfresh_token");
    if (!token) return null;

    try {
        const parts = token.split(".");
        if (parts.length !== 3) throw new Error("Invalid token format");
        const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
        const payload = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")));
        if (!payload.exp || Date.now() >= payload.exp * 1000) throw new Error("Token expired");
        return token;
    } catch (error) {
        clearFarmFreshSession("Your login session has expired. Please log in again.");
        window.location.replace("/login.html?reason=session_expired");
        return null;
    }
}

function handleAuthFailure(response) {
    if (response.status === 401) {
        clearFarmFreshSession("Your login session has expired or is invalid. Please log in again.");
        window.location.replace("/login.html?reason=session_expired");
        return true;
    }
    return false;
}
