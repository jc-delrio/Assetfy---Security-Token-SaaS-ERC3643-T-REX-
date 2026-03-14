import DistributionInvestorListCard from "../components/distribution-investor-list-card";

export default function DistributionInvestorList() {
    return (
        <div className="w-full flex flex-col gap-2 transition-all">
            <DistributionInvestorListCard 
                name="Nombre Apellidos"
                email="nombre.apellidos@gmail.com"
                amount="30,00 €"
                tokens="3"
            />

            <DistributionInvestorListCard 
                name="Nombre Apellidos"
                email="nombre.apellidos@gmail.com"
                amount="30,00 €"
                tokens="3"
            />

            <DistributionInvestorListCard 
                name="Nombre Apellidos"
                email="nombre.apellidos@gmail.com"
                amount="30,00 €"
                tokens="3"
            />

            <DistributionInvestorListCard 
                name="Nombre Apellidos"
                email="nombre.apellidos@gmail.com"
                amount="30,00 €"
                tokens="3"
            />

            <DistributionInvestorListCard 
                name="Nombre Apellidos"
                email="nombre.apellidos@gmail.com"
                amount="30,00 €"
                tokens="3"
            />
        </div>
    )
}
