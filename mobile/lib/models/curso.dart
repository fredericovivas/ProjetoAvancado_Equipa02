/// Curso da oferta formativa.
///
/// As vagas vêm sempre do serviço central (capacidade menos inscrições
/// ativas), para a aplicação web e a móvel mostrarem os mesmos dados.
class Curso {
  const Curso({
    required this.id,
    required this.nome,
    required this.descricao,
    required this.capacidade,
    required this.vagas,
  });

  factory Curso.fromJson(Map<String, dynamic> json) => Curso(
    id: json['id'] as int,
    nome: json['nome'] as String,
    descricao: (json['descricao'] as String?) ?? '',
    capacidade: json['capacidade'] as int,
    vagas: json['vagas'] as int,
  );

  final int id;
  final String nome;
  final String descricao;
  final int capacidade;
  final int vagas;

  bool get completo => vagas <= 0;
}
