/// Sessão do utilizador autenticado. Fica apenas em memória.
class Sessao {
  const Sessao({required this.nome, required this.email, required this.token});

  factory Sessao.fromJson(Map<String, dynamic> json) => Sessao(
    nome: json['nome'] as String,
    email: json['email'] as String,
    token: json['token'] as String,
  );

  final String nome;
  final String email;
  final String token;
}
