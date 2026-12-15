// require administrator access
function requireAdmin(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message: "You must be logged in."
        });
    }

    if (req.session.user.role !== "admin") {
        return res.status(403).json({
            message: "Administrator access required."
        });
    }

    next();
}

// require client access
function requireClient(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message: "You must be logged in."
        });
    }
    if (req.session.user.role !== "client") {
        return res.status(403).json({
            message: "Client access required."
        });
    }
    next();
}

module.exports = {
    requireAdmin,
    requireClient
};