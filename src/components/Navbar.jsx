import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, NavLink } from "react-router-dom";
import { logoutUser } from "../features/auth/authSlice";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Container,
  Badge,
} from "@mui/material";
import {
  ShoppingCart,
  Person,
  ExitToApp,
  Dashboard,
  ListAlt,
} from "@mui/icons-material";

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/login");
    handleClose();
  };

  const navItems = [
    { label: "Products", path: "/products", icon: <ListAlt /> },
    { label: "CRUD Operations", path: "/crud", icon: <Dashboard /> },
  ];

  return (
    <AppBar 
      position="sticky" // Changed from static to sticky
      elevation={0} // Removed elevation (border/shadow)
      sx={{
        backgroundColor: "white", // White background
        color: "text.primary", // Dark text color
        borderBottom: "none", // Remove any border
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)", // Subtle shadow instead of border
      }}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ py: 1 }}>
          <Box 
            sx={{ 
              display: "flex", 
              alignItems: "center", 
              mr: 4,
              textDecoration: "none"
            }}
            component={NavLink}
            to="/products"
          >
            <ShoppingCart 
              sx={{ 
                color: "#1976d2",
                fontSize: 28,
                mr: 1 
              }} 
            />
            <Typography
              variant="h6"
              component="div"
              sx={{ 
                fontWeight: "bold", 
                color: "#1976d2",
                display: { xs: "none", sm: "block" } 
              }}
            >
              Product Management
            </Typography>
          </Box>

          <Box sx={{ flexGrow: 1, display: "flex", gap: 1 }}>
            {navItems.map((item) => (
              <Button
                key={item.path}
                component={NavLink}
                to={item.path}
                sx={{
                  color: "text.secondary",
                  textTransform: "none",
                  fontWeight: 500,
                  borderRadius: 2,
                  px: 2,
                  "&:hover": {
                    backgroundColor: "rgba(25, 118, 210, 0.04)",
                    color: "#1976d2",
                  },
                  "&.active": {
                    backgroundColor: "rgba(25, 118, 210, 0.08)",
                    color: "#1976d2",
                    fontWeight: 600,
                  },
                }}
                startIcon={item.icon}
              >
                {item.label}
              </Button>
            ))}
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", ml: 2 }}>
            <Typography
              variant="body2"
              sx={{ 
                mr: 2, 
                display: { xs: "none", md: "block" },
                color: "text.secondary",
                fontWeight: 500,
              }}
            >
              Welcome, <span style={{ color: "#1976d2", fontWeight: 600 }}>
                {user?.firstName || user?.username || "User"}
              </span>
            </Typography>
            
            <IconButton 
              onClick={handleMenu} 
              sx={{ 
                "&:hover": {
                  backgroundColor: "rgba(25, 118, 210, 0.04)",
                }
              }}
            >
              <Badge 
                badgeContent={1} 
                color="error"
                sx={{
                  "& .MuiBadge-badge": {
                    fontSize: 10,
                    height: 16,
                    minWidth: 16,
                  }
                }}
              >
                <Avatar
                  src={user?.image}
                  alt={user?.username}
                  sx={{ 
                    width: 36, 
                    height: 36,
                    backgroundColor: "#1976d2",
                  }}
                >
                  <Person sx={{ fontSize: 20 }} />
                </Avatar>
              </Badge>
            </IconButton>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleClose}
              PaperProps={{
                elevation: 3,
                sx: {
                  mt: 1.5,
                  minWidth: 180,
                  borderRadius: 2,
                  overflow: 'visible',
                  '&:before': {
                    content: '""',
                    display: 'block',
                    position: 'absolute',
                    top: 0,
                    right: 14,
                    width: 10,
                    height: 10,
                    bgcolor: 'background.paper',
                    transform: 'translateY(-50%) rotate(45deg)',
                    zIndex: 0,
                  },
                },
              }}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            >
              <MenuItem 
                disabled 
                sx={{ 
                  opacity: 1,
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  py: 1.5,
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  Signed in as
                </Typography>
                <Typography variant="body2" fontWeight="bold" color="#1976d2">
                  {user?.username}
                </Typography>
              </MenuItem>
              <MenuItem 
                onClick={handleLogout}
                sx={{ 
                  py: 1.5,
                  "&:hover": {
                    backgroundColor: "rgba(244, 67, 54, 0.08)",
                  }
                }}
              >
                <ExitToApp sx={{ mr: 1.5, fontSize: 20, color: "#f44336" }} />
                <Typography color="#f44336" fontWeight={500}>
                  Logout
                </Typography>
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;