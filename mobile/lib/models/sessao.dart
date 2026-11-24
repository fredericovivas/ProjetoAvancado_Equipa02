/// Sessão do utilizador autenticado. Fica apenas em memória.
class Sessao {
  const Sessao({required this.nome, required this.email, required this.token});

  final String nome;
  final String email;
  final String token;
}
