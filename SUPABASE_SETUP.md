# Configuração Ideal do Supabase para Recuperação de Senha

Para evitar o erro de `localhost` e a necessidade de copiar e colar URLs manuais, a melhor prática é hospedar uma página simples que lida com a redefinição da senha.

Eu criei o arquivo `reset_password.html` na sua pasta de artefatos. Este arquivo já contém o código necessário para se conectar ao seu projeto Supabase.

## Passo 1: Hospedar a Página
Você precisa colocar o arquivo `reset_password.html` em um local público. Algumas opções gratuitas e rápidas:

*   **GitHub Pages**: Se você tem um repositório, ative o Pages e suba este arquivo.
*   **Vercel / Netlify**: Basta arrastar o arquivo para o deploy.
*   **Seu Próprio Site**: Se já tiver um site, crie uma rota (ex: `seu-site.com/reset`) com este conteúdo.

O objetivo é ter uma URL pública final parecida com:
`https://seu-usuario.github.io/reset_password.html`

## Passo 2: Configurar o Supabase
1.  Acesse o painel do seu projeto no **Supabase**.
2.  Vá em **Authentication** -> **URL Configuration**.
3.  No campo **Site URL**, apague `localhost:3000` e coloque a URL pública que você criou no Passo 1 (ex: `https://seu-usuario.github.io/reset_password.html`).
4.  Salve as alterações.

## Resultado
A partir de agora:
1.  O usuário clica em "Esqueceu a senha?" na extensão.
2.  Recebe o e-mail.
3.  Clica no link do e-mail.
4.  É redirecionado para sua página `reset_password.html` (sem erros de localhost).
5.  Digita a nova senha e clica em "Atualizar".
6.  Pronto! A senha foi alterada e ele pode voltar para a extensão e logar.
