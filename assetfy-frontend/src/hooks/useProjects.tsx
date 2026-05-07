import { useContext } from "react";
import { ProjectContext } from "@/context/project-context";
import type { ProjectContextType } from "@/context/project-context";

export function useProjects(): ProjectContextType {
    const context = useContext(ProjectContext);
    if (!context) throw new Error("useProjects must be used within ProjectProvider");
    return context;
}