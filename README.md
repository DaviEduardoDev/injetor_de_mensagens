# Injetor de Mensagens (Message Injector)

O **Injetor de Mensagens** é uma extensão de navegador projetada para facilitar o gerenciamento e acesso rápido às suas notas e mensagens. Compatível com Chrome, Edge, Brave e Firefox.

## 🚀 Funcionalidades Principais

*   **Acesso Rápido (Quick Search)**:
    *   Pressione `Ctrl+Shift+K` (ou `Command+Shift+K` no Mac) para abrir a barra de pesquisa "Spotlight" em qualquer página.
    *   Pesquise e acesse suas mensagens instantaneamente.
*   **Internacionalização (i18n)**:
    *   Suporte completo para **Português (Brasil)** e **Inglês**.
    *   Detecção automática e seletor manual de idioma na interface.
*   **Autenticação Segura**:
    *   Login e Registro integrados.
    *   **Recuperação de Senha**: Fluxo completo de redefinição de senha via e-mail.
*   **Cross-Browser**:
    *   Funciona perfeitamente em navegadores baseados em Chromium e Firefox.

## 📦 Instalação (Modo Desenvolvedor)

### Chrome / Edge / Brave
1.  Acesse `chrome://extensions`.
2.  Ative o **Modo do desenvolvedor** (canto superior direito).
3.  Clique em **Carregar sem compactação** (Load unpacked).
4.  Selecione a pasta raiz deste projeto via explorador de arquivos.

### Firefox
1.  Acesse `about:debugging#/runtime/this-firefox`.
2.  Clique em **Carregar extensão temporária...**.
3.  Selecione o arquivo `manifest.json` dentro da pasta do projeto.

## 🔧 Configuração de Recuperação de Senha

Para que a funcionalidade de "Esqueceu a senha?" funcione corretamente e evite erros de redirecionamento (localhost), certifique-se de configurar a página de redefinição.

📄 **Consulte o arquivo:** [`SUPABASE_SETUP.md`](./SUPABASE_SETUP.md)

Este arquivo contém o passo a passo para hospedar o `reset_password.html` e configurar o painel do Supabase.

## 🏗️ Como Construir (Build)

Este projeto funciona tanto para **Chrome/Edge** quanto para **Firefox**, mas cada um exige um arquivo `manifest.json` levemente diferente.

Para facilitar, use o script de build incluído:

1.  Abra o terminal na pasta do projeto.
2.  Execute:
    ```bash
    ./build.sh
    ```
3.  O script criará uma pasta `dist/` com:
    *   `dist/injetor-chrome.zip`: Versão pronta para Chrome Web Store.
    *   `dist/injetor-firefox.zip`: Versão pronta para Firefox Add-ons.
    *   Pastas descompactadas `dist/chrome` e `dist/firefox` para carregar em modo desenvolvedor.

## 📂 Estrutura do Projeto

*   `manifest.json`: Configuração principal da extensão.
*   `_locales/`: Arquivos de tradução (en, pt_BR).
*   `ui-patch.js`: Script responsável por injetar traduções e lógica de UI dinâmica.
*   `content.js`: Lógica da barra de pesquisa rápida e injeção na página.
*   `background.js`: Gerenciamento de eventos e atalhos de teclado.
*   `reset_password.html`: Página independente para redefinição de senha (deve ser hospedada externamente).

## ⌨️ Atalhos

*   **Abrir Pesquisa**: `Ctrl+Shift+K` (Win/Linux) ou `Command+Shift+K` (Mac).
    *   *Nota: Se o atalho não funcionar, verifique `chrome://extensions/shortcuts` para configurar conflitos.*

---
Desenvolvido com ❤️ por Davi Eduardo.
