export default async function handler(req, res) {
    const username = 'siminiceanurazvan-cloud'; 
    const token = process.env.GITHUB_TOKEN;

    if (!token) {
        return res.status(500).json({ error: "Configurație incompletă: GITHUB_TOKEN lipsește de pe server." });
    }

    try {
        const response = await fetch(`https://api.github.com/users/${username}/repos?per_page=100`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/vnd.github.v3+json',
                'User-Agent': 'Portofoliu-Web-ULBS'
            },
        });

        if (!response.ok) {
            return res.status(response.status).json({ error: `Eroare din partea GitHub API: ${response.status}` });
        }

        const data = await response.json();
        
        // Optimizare: cache pe server pentru 1 oră pentru a proteja cota token-ului
        res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate'); 
        return res.status(200).json(data);

    } catch (error) {
        return res.status(500).json({ error: "Eroare internă de server în proxy funcție." });
    }
}