import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider, createBrowserRouter } from "react-router-dom";
import { routes } from './router/routes';
import { AuthProvider } from "@/context/auth-context";
import './App.css'

const router = createBrowserRouter(routes);

createRoot(document.getElementById("root")!).render(
    <AuthProvider>
        <StrictMode>
            <RouterProvider router={router} />
        </StrictMode>
    </AuthProvider>
);