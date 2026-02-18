const { default: ModelClient, isUnexpected } = require("@azure-rest/ai-inference");
const { AzureKeyCredential } = require("@azure/core-auth");
require('dotenv').config();

async function testGitHubToken() {
    const token = process.env.GITHUB_TOKEN;

    console.log('🔍 Verificando configuración de GitHub Models...');
    console.log('Token presente:', !!token);
    console.log('Token tipo:', token?.startsWith('ghp_') ? 'GitHub Personal Access Token (classic)' :
                           token?.startsWith('github_pat_') ? 'GitHub Personal Access Token (fine-grained)' :
                           'Otro tipo');

    if (!token || token === 'tu_github_token_aqui') {
        console.log('❌ ERROR: Token no configurado o es placeholder');
        console.log('📝 Instrucciones:');
        console.log('1. Ve a https://github.com/settings/tokens');
        console.log('2. Crea un "Personal Access Token (classic)"');
        console.log('3. Copia el token y pégalo en backend/.env como GITHUB_TOKEN=tu_token_aqui');
        return;
    }

    console.log('✅ Token configurado, probando conexión...');

    try {
        const endpoint = "https://models.github.ai/inference";
        const client = ModelClient(endpoint, new AzureKeyCredential(token));

        console.log('📡 Enviando petición de prueba mínima...');

        const response = await client.path("/chat/completions").post({
            body: {
                messages: [
                    { role: "user", content: "Di 'OK' si me entiendes." }
                ],
                model: "openai/gpt-4.1",
                max_tokens: 5,
                temperature: 0
            }
        });

        if (isUnexpected(response)) {
            console.log('❌ ERROR en GitHub Models API:');
            console.log('Código:', response.status);
            console.log('Mensaje:', response.body?.error?.message || 'Desconocido');
            console.log('Tipo de error:', response.body?.error?.type || 'Desconocido');

            if (response.body?.error?.message?.includes('authentication')) {
                console.log('💡 Posible solución: Verifica que el token tenga permisos para GitHub Models');
            }
            return;
        }

        console.log('✅ ¡Conexión exitosa!');
        console.log('Respuesta:', response.body.choices[0].message.content);

    } catch (error) {
        console.log('❌ ERROR de conexión:');
        console.log('Mensaje:', error.message);

        if (error.message.includes('ENOTFOUND')) {
            console.log('💡 Posible causa: Problemas de conexión a internet');
        } else if (error.message.includes('timeout')) {
            console.log('💡 Posible causa: Timeout en la conexión');
        } else {
            console.log('💡 Posible causa: Token inválido o sin permisos');
        }
    }
}

testGitHubToken();