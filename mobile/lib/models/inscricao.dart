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
