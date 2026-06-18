import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider, createBrowserRouter } from "react-router-dom";
import { routes } from './router/routes';
import { UserProvider } from "@/context/user-context";
import { ProjectProvider } from "@/context/project-context";
import { FinancingProvider } from "@/context/financing-context";
import { InvestmentProvider } from "@/context/investment-context";
import { DistributionProvider } from "@/context/distribution-context";
import { Toaster } from "sonner";
import './App.css'

const router = createBrowserRouter(routes);

createRoot(document.getElementById("root")!).render(
    <UserProvider>
        <ProjectProvider>
            <FinancingProvider>
                <InvestmentProvider>
                    <DistributionProvider>
                        <StrictMode>
                            <RouterProvider router={router} />
                            <Toaster richColors closeButton position="bottom-center" duration={3000} />
                        </StrictMode>
                    </DistributionProvider>
                </InvestmentProvider>
            </FinancingProvider>
        </ProjectProvider>
    </UserProvider>
);
