# Segurança

## Autenticação e autorização
Tokens de sessão aleatórios de 256 bits; na base guarda-se só o SHA-256. Expiram (`TOKEN_TTL_MIN`, 480 minutos por defeito) e terminam no logout. Os perfis (administrador e participante) são verificados no servidor. Inscrições alheias devolvem 404.

## Palavras-passe: hash com salt
scrypt (N=2^17, r=8, p=1) com salt aleatório de 16 bytes e comparação em tempo constante.

## Proteção das comunicações (TLS)
HTTPS com certificado de demonstração autoassinado. HTTP só em desenvolvimento (`ALLOW_HTTP=true`).

## Gestão de segredos e chaves
`.env` e `certs/` não vão para o Git. A chave privada nunca é distribuída às aplicações.

## Cifragem adicional: necessidade e justificação
O ficheiro da base e as cópias não são cifrados. Num ambiente de demonstração com dados fictícios, a proteção faz-se por permissões de acesso às pastas. Com dados reais, a cifragem deve ser reavaliada.

## Testes de acesso indevido
Testes automáticos: 401 sem sessão, 403 sem perfil, cancelamento só das próprias inscrições e token inválido após logout ou expiração. Teste manual (17/12/2026): pedido sem token e login com palavra-passe errada devolveram 401.

## Limitações
Não há limite de tentativas de login; cada hash usa cerca de 128 MB; os registos não têm rotação.