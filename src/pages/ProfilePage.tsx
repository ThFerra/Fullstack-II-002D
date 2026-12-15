/** Datos del perfil que entrega usuarios-service (GET /api/usuarios/me). */
type CustomerAccountLike = {
  run: string
  nombre: string
  apellidos: string | null
  correo: string
  telefono: string | null
  tipo: string
  region: string | null
  comuna: string | null
  direccion: string | null
}

// Datos que el usuario puede editar. El RUN y el correo solo se muestran (no se pueden cambiar).
type ProfileForm = {
  nombre: string
  apellidos: string
  telefono: string
  region: string
  comuna: string
  direccion: string
}

// Muestra el RUN guardado (ej. "123456785") con guion: "12345678-5"
const formatearRun = (run: string) => (run.length > 1 ? `${run.slice(0, -1)}-${run.slice(-1)}` : run)

type ProfilePageProps = {
  activeAccount: CustomerAccountLike | null
  profileForm: ProfileForm
  profileMessage: string
  regiones: Array<{ nombre: string; comunas: string[] }>
  onOpenLogin: () => void
  onOpenRegister: () => void
  onLogout: () => void
  onChange: (next: ProfileForm) => void
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
}

export function ProfilePage({
  activeAccount,
  profileForm,
  profileMessage,
  regiones,
  onOpenLogin,
  onOpenRegister,
  onLogout,
  onChange,
  onSubmit,
}: ProfilePageProps) {
  if (!activeAccount) {
    return (
      <section className="section-block profile-layout">
        <div className="profile-card profile-guest">
          <p className="eyebrow">Tu cuenta</p>
          <h2>Ingresa para ver tu perfil</h2>
          <p>Inicia sesión o crea una cuenta para guardar tus datos y dirección de contacto.</p>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={onOpenLogin}>Iniciar sesión</button>
            <button type="button" className="btn btn-secondary" onClick={onOpenRegister}>Crear cuenta</button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="section-block profile-layout">
      <div className="profile-card profile-account-card">
        <div className="profile-heading-row">
          <div>
            <p className="eyebrow">Mi cuenta</p>
            <h2>Hola, {activeAccount.nombre}</h2>
            <p className="profile-email">Administra tus datos y dirección de contacto.</p>
          </div>
          <button type="button" className="btn btn-outline-secondary" onClick={onLogout}>Cerrar sesión</button>
        </div>

        <div className="account-summary-grid">
          <div className="account-summary-item"><span>Cuenta</span><strong>{activeAccount.tipo || 'Cliente'}</strong></div>
          <div className="account-summary-item"><span>Correo registrado</span><strong>{activeAccount.correo}</strong></div>
          <div className="account-summary-item"><span>Dirección</span><strong>{activeAccount.direccion || 'Agrega tu dirección'}</strong></div>
        </div>

        <form className="form-box profile-edit-form" onSubmit={onSubmit}>
          <div className="profile-section-heading">
            <h3>Datos personales y dirección</h3>
            <p>Puedes actualizar tus datos personales y tu dirección. El RUN y el correo no se pueden modificar.</p>
          </div>
          <div className="two-columns">
            <label>Nombre<input autoComplete="given-name" value={profileForm.nombre} onChange={(event) => onChange({ ...profileForm, nombre: event.target.value })} required /></label>
            <label>Apellidos<input autoComplete="family-name" value={profileForm.apellidos} onChange={(event) => onChange({ ...profileForm, apellidos: event.target.value })} required /></label>
            <label>RUN<input className="input-solo-lectura" value={formatearRun(activeAccount.run)} readOnly aria-readonly="true" /></label>
            <label>Correo electrónico<input type="email" className="input-solo-lectura" value={activeAccount.correo} readOnly aria-readonly="true" /></label>
            <label>Región<select autoComplete="address-level1" value={profileForm.region} onChange={(event) => onChange({ ...profileForm, region: event.target.value, comuna: '' })} required>
              <option value="">Selecciona región</option>
              {regiones.map((region) => <option key={region.nombre} value={region.nombre}>{region.nombre}</option>)}
            </select></label>
            <label>Comuna<select autoComplete="address-level2" value={profileForm.comuna} onChange={(event) => onChange({ ...profileForm, comuna: event.target.value })} disabled={!profileForm.region} required>
              <option value="">Selecciona comuna</option>
              {regiones.find((region) => region.nombre === profileForm.region)?.comunas.map((comuna) => <option key={comuna} value={comuna}>{comuna}</option>)}
            </select></label>
            <label>Teléfono<input type="tel" autoComplete="tel" value={profileForm.telefono} onChange={(event) => onChange({ ...profileForm, telefono: event.target.value })} required /></label>
            <label>Dirección<input autoComplete="street-address" value={profileForm.direccion} onChange={(event) => onChange({ ...profileForm, direccion: event.target.value })} required /></label>
          </div>
          {profileMessage && <p className="form-message" role="status">{profileMessage}</p>}
          <button type="submit" className="btn btn-primary">Guardar cambios</button>
        </form>
      </div>
    </section>
  )
}
