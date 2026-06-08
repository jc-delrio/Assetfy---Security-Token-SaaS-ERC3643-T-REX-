export type Investment = {
    id: string;
    investor_id: string;
    financing_id: string;
    amount: number;
    price: number;
    created_at: string;
    investor?: {
        first_name: string;
        last_name: string;
        address: string;
    };
};
