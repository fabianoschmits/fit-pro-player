// Entrada de visitante somente para o preview do menu dinâmico.
// O hostname de produção (fitpp.com.br/www) nunca ativa esta opção, mesmo se
// este código for levado adiante depois do teste.
export function isTestVisitorHost(hostname = '') {
  return hostname === 'localhost'
    || hostname === '127.0.0.1'
    || hostname.startsWith('fit-pro-player-git-menu-di-')
}

export const TEST_VISITOR_KEY = 'fpp_test_visitor_v1'
