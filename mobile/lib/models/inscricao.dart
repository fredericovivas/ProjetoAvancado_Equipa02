enum EstadoInscricao { ativa, cancelada }

/// Inscrição do participante autenticado num curso.
class Inscricao {
  const Inscricao({
    required this.id,
    required this.cursoId,
    required this.cursoNome,
    required this.estado,
    required this.data,
  });

  factory Inscricao.fromJson(Map<String, dynamic> json) => Inscricao(
    id: json['id'] as int,
    cursoId: json['cursoId'] as int,
    cursoNome: json['cursoNome'] as String,
    estado: _estadoDe(json['estado']),
    data: DateTime.parse(json['data'] as String).toLocal(),
  );

  static EstadoInscricao _estadoDe(Object? valor) => switch (valor) {
    'ativa' => EstadoInscricao.ativa,
    'cancelada' => EstadoInscricao.cancelada,
    _ => throw const FormatException('Estado de inscrição inválido'),
  };

  final int id;
  final int cursoId;
  final String cursoNome;
  final EstadoInscricao estado;
  final DateTime data;

  bool get ativa => estado == EstadoInscricao.ativa;

  Inscricao copyWith({EstadoInscricao? estado}) => Inscricao(
    id: id,
    cursoId: cursoId,
    cursoNome: cursoNome,
    estado: estado ?? this.estado,
    data: data,
  );
}
