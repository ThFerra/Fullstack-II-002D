// Bandeja de comentarios del formulario "Contáctanos", visible solo en el Panel Admin.
// Los comentarios están guardados en MySQL (contacto-service); aquí el administrador
// los revisa, los responde, los archiva o los elimina.
import { useState } from 'react'
import type { ConsultaApi, EstadoConsulta } from '../../api/services'

type Filtro = 'TODAS' | EstadoConsulta

const ETIQUETA_ESTADO: Record<EstadoConsulta, string> = {
  PENDIENTE: 'Pendiente',
  RESPONDIDA: 'Respondida',
  ARCHIVADA: 'Archivada',
}

const FILTROS: Array<{ valor: Filtro; texto: string }> = [
  { valor: 'TODAS', texto: 'Todos' },
  { valor: 'PENDIENTE', texto: 'Pendientes' },
  { valor: 'RESPONDIDA', texto: 'Respondidos' },
  { valor: 'ARCHIVADA', texto: 'Archivados' },
]

const MAX_RESPUESTA = 1000

const formatearFecha = (fecha: string) =>
  new Date(fecha).toLocaleString('es-CL', { dateStyle: 'medium', timeStyle: 'short' })

type ComentariosAdminProps = {
  consultas: ConsultaApi[]
  cargando: boolean
  error: string
  onRecargar: () => void
  // Devuelven true si el backend aceptó la acción.
  onResponder: (consulta: ConsultaApi, respuesta: string) => Promise<boolean>
  onCambiarEstado: (consulta: ConsultaApi, estado: EstadoConsulta) => Promise<boolean>
  onEliminar: (consulta: ConsultaApi) => Promise<boolean>
}

export function ComentariosAdmin({
  consultas,
  cargando,
  error,
  onRecargar,
  onResponder,
  onCambiarEstado,
  onEliminar,
}: ComentariosAdminProps) {
  const [filtro, setFiltro] = useState<Filtro>('TODAS')
  const [respondiendoId, setRespondiendoId] = useState<number | null>(null)
  const [borrador, setBorrador] = useState('')
  const [errorRespuesta, setErrorRespuesta] = useState('')
  const [confirmandoEliminarId, setConfirmandoEliminarId] = useState<number | null>(null)
  const [enviando, setEnviando] = useState(false)

  const pendientes = consultas.filter((c) => c.estado === 'PENDIENTE').length
  const visibles = filtro === 'TODAS' ? consultas : consultas.filter((c) => c.estado === filtro)

  const abrirRespuesta = (consulta: ConsultaApi) => {
    setRespondiendoId(consulta.id)
    setBorrador(consulta.respuesta ?? '')
    setErrorRespuesta('')
    setConfirmandoEliminarId(null)
  }

  const cerrarRespuesta = () => {
    setRespondiendoId(null)
    setBorrador('')
    setErrorRespuesta('')
  }

  const enviarRespuesta = async (event: React.FormEvent<HTMLFormElement>, consulta: ConsultaApi) => {
    event.preventDefault()
    const texto = borrador.trim()
    if (!texto) {
      setErrorRespuesta('Escribe una respuesta antes de enviarla.')
      return
    }
    if (texto.length > MAX_RESPUESTA) {
      setErrorRespuesta(`La respuesta debe tener máximo ${MAX_RESPUESTA} caracteres.`)
      return
    }
    setEnviando(true)
    const ok = await onResponder(consulta, texto)
    setEnviando(false)
    if (ok) cerrarRespuesta()
  }

  return (
    <section className="admin-card admin-comentarios" aria-labelledby="titulo-comentarios">
      <div className="comentarios-header">
        <h3 id="titulo-comentarios">
          Comentarios de clientes{' '}
          {pendientes > 0 && (
            <span className="badge rounded-pill comentarios-contador">
              {pendientes} {pendientes === 1 ? 'pendiente' : 'pendientes'}
            </span>
          )}
        </h3>
        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onRecargar} disabled={cargando}>
          {cargando ? 'Cargando…' : 'Actualizar'}
        </button>
      </div>

      <div className="comentarios-filtros" role="group" aria-label="Filtrar comentarios por estado">
        {FILTROS.map(({ valor, texto }) => (
          <button
            key={valor}
            type="button"
            className={`btn btn-sm ${filtro === valor ? 'btn-primary' : 'btn-outline-secondary'}`}
            aria-pressed={filtro === valor}
            onClick={() => setFiltro(valor)}
          >
            {texto}
          </button>
        ))}
      </div>

      {error && <p className="api-error" role="alert">{error}</p>}

      {!error && !cargando && visibles.length === 0 && (
        <p className="comentarios-vacio">
          {filtro === 'TODAS' ? 'Todavía no hay comentarios.' : 'No hay comentarios en este estado.'}
        </p>
      )}

      <div className="comentarios-lista">
        {visibles.map((consulta) => (
          <article key={consulta.id} className={`comentario comentario-${consulta.estado.toLowerCase()}`}>
            <header className="comentario-header">
              <div>
                <strong>{consulta.nombre}</strong>{' '}
                <a href={`mailto:${consulta.correo}`}>{consulta.correo}</a>
                <div className="comentario-fecha">
                  <time dateTime={consulta.creadoEn}>{formatearFecha(consulta.creadoEn)}</time>
                </div>
              </div>
              <span className={`badge estado-${consulta.estado.toLowerCase()}`}>{ETIQUETA_ESTADO[consulta.estado]}</span>
            </header>

            <p className="comentario-mensaje">{consulta.mensaje}</p>

            {consulta.respuesta && respondiendoId !== consulta.id && (
              <div className="comentario-respuesta">
                <strong>Respuesta:</strong> {consulta.respuesta}
              </div>
            )}

            {respondiendoId === consulta.id ? (
              <form className="comentario-form" onSubmit={(event) => void enviarRespuesta(event, consulta)} noValidate>
                <label htmlFor={`respuesta-${consulta.id}`}>Respuesta para {consulta.nombre}</label>
                <textarea
                  id={`respuesta-${consulta.id}`}
                  rows={3}
                  maxLength={MAX_RESPUESTA}
                  value={borrador}
                  aria-invalid={errorRespuesta ? true : undefined}
                  aria-describedby={errorRespuesta ? `error-respuesta-${consulta.id}` : undefined}
                  onChange={(event) => {
                    setBorrador(event.target.value)
                    if (errorRespuesta) setErrorRespuesta('')
                  }}
                />
                {errorRespuesta && (
                  <small id={`error-respuesta-${consulta.id}`} className="campo-error">{errorRespuesta}</small>
                )}
                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary btn-sm" disabled={enviando}>
                    {enviando ? 'Enviando…' : 'Enviar respuesta'}
                  </button>
                  <button type="button" className="btn btn-outline-secondary btn-sm" onClick={cerrarRespuesta}>Cancelar</button>
                </div>
              </form>
            ) : (
              <div className="comentario-acciones d-flex flex-wrap gap-2">
                {consulta.estado !== 'ARCHIVADA' && (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => abrirRespuesta(consulta)}>
                    {consulta.respuesta ? 'Editar respuesta' : 'Responder'}
                  </button>
                )}
                {consulta.estado === 'ARCHIVADA' ? (
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => void onCambiarEstado(consulta, consulta.respuesta ? 'RESPONDIDA' : 'PENDIENTE')}
                  >
                    Reabrir
                  </button>
                ) : (
                  <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => void onCambiarEstado(consulta, 'ARCHIVADA')}>
                    Archivar
                  </button>
                )}
                {confirmandoEliminarId === consulta.id ? (
                  <span className="comentario-confirmar">
                    ¿Eliminar este comentario?{' '}
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={async () => {
                        if (await onEliminar(consulta)) setConfirmandoEliminarId(null)
                      }}
                    >
                      Sí, eliminar
                    </button>{' '}
                    <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setConfirmandoEliminarId(null)}>
                      No
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    aria-label={`Eliminar comentario de ${consulta.nombre}`}
                    onClick={() => setConfirmandoEliminarId(consulta.id)}
                  >
                    Eliminar
                  </button>
                )}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
