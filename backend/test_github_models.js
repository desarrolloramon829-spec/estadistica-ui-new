const { default: ModelClient, isUnexpected } = require("@azure-rest/ai-inference");
const { AzureKeyCredential } = require("@azure/core-auth");
require('dotenv').config();

async function testGitHubModels() {
    try {
        const token = process.env.GITHUB_TOKEN;
        const endpoint = "https://models.github.ai/inference";
        const model = "openai/gpt-4.1";

        console.log('🔍 Probando conexión con GitHub Models...');
        console.log('Token configurado:', token ? 'Sí' : 'No');
        console.log('Endpoint:', endpoint);
        console.log('Model:', model);

        if (!token || token === 'tu_github_token_aqui') {
            console.error('❌ GITHUB_TOKEN no configurado');
            return;
        }

        const client = ModelClient(endpoint, new AzureKeyCredential(token));

        console.log('📡 Enviando petición de prueba...');

        const response = await client.path("/chat/completions").post({
            body: {
                messages: [
                    { role: "system", content: "Responde solo con 'OK' si recibes este mensaje." },
                    { role: "user", content: "Confirma que puedes generar respuestas." }
                ],
                temperature: 0.5,
                top_p: 0.9,
                model: model,
                max_tokens: 10
            }
        });

        if (isUnexpected(response)) {
            console.error('❌ Error en respuesta:', response.body.error);
            return;
        }

        console.log('✅ Conexión exitosa!');
        console.log('Respuesta:', response.body.choices[0].message.content);

    } catch (error) {
        console.error('❌ Error de conexión:', error.message);
        console.error('Stack:', error.stack);
    }
}

testGitHubModels();