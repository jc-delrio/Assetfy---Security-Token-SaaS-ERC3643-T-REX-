import { Button } from "@/components/ui/button";
import { Globe } from "lucide-react";
import ProjectsList from "../components/projects-list";

export default function IndexPage() {
    return (
        <div className="h-screen flex flex-col bg-neutral-50">
            <div className="w-full flex justify-center lg:pt-12 pt-0 bg-linear-to-bl from-primary/40 to-primary/10 rounded-b-xl">
                <div className="max-w-7xl h-full grid grid-cols-12 items-end p-6 lg:gap-4 gap-8 rounded-xl">
                    <div className="lg:col-span-5 col-span-12 flex lg:flex-row flex-col lg:items-center items-start lg:gap-6 gap-4 transition-all">
                        <div>
                            <div className="lg:w-24 w-20 lg:h-24 h-20 flex items-center justify-center rounded-lg bg-white">
                                <img src="/images/assetfy-logo.svg" className="w-2/3" alt="Company Logo" />
                            </div>
                        </div>
                        
                        <div className="flex flex-col">
                            <p className="text-xl font-medium">Company</p>
                            <p className="text-sm font-light">Assetfy es una plataforma que permite a otras empresas tokenizar activos reales de una forma sencilla y rápida.</p>
                            <div className="flex items-center gap-2 mt-2">
                                <Globe size={16} strokeWidth={1.5}/>
                                <p className="text-sm font-light">España</p>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-7 col-span-12 flex items-center lg:justify-end justify-center gap-2">
                        <Button variant={"outline"} className="w-32">
                            Acceder
                        </Button>
                        <Button className="w-32">
                            Registrarme
                        </Button>
                    </div>
                </div>
            </div>

            {/* Projects List */}
            <ProjectsList />
        </div>
    )
}
