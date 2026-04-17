import { supabase } from '../config/supabase.js';

export const registerInvestor = async (req, res) => {
    const { investorData } = req.body;

    const { data, error } = await supabase
        .from('investors')
        .insert([{
            id: investorData.id,
            first_name: investorData.first_name,
            last_name: investorData.last_name,
            dni: investorData.dni,
            country: investorData.country,
            address: '0x',
            company_id: investorData.company_id
        }])
        .select();

    if (error) throw new Error(`Fallo en Supabase: ${error.message}`);

    res.json({
        success: true,
        investorId: data[0].id,
    });
};
