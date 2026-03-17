import ProjectDistributionListCard from "./project-distribution-list-card";

export default function ProjectDistributionList() {
    return (
        <div className="w-full flex flex-col gap-2 transition-all">
            <ProjectDistributionListCard 
                name="Nombre Apellidos"
                email="nombre.apellidos@gmail.com"
                amount="30,00 €"
                tokens="3"
            />

            <ProjectDistributionListCard 
                name="Nombre Apellidos"
                email="nombre.apellidos@gmail.com"
                amount="30,00 €"
                tokens="3"
            />

            <ProjectDistributionListCard 
                name="Nombre Apellidos"
                email="nombre.apellidos@gmail.com"
                amount="30,00 €"
                tokens="3"
            />

            <ProjectDistributionListCard 
                name="Nombre Apellidos"
                email="nombre.apellidos@gmail.com"
                amount="30,00 €"
                tokens="3"
            />

            <ProjectDistributionListCard 
                name="Nombre Apellidos"
                email="nombre.apellidos@gmail.com"
                amount="30,00 €"
                tokens="3"
            />
        </div>
    )
}
