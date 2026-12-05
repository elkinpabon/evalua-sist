import { useState } from "react";
import { emblems, type Emblem } from "./emblems";
import { api, type Perform, type User } from "./model";

export function Avatar({ id }: { id: Emblem }) {
  const art = emblems[id] ?? emblems.buho;
  return (
    <svg className="emblem" viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="13" fill={art.paper} />
      <path d={art.path} fill={art.ink} fillRule="evenodd" />
    </svg>
  );
}
export function Profile({
  user,
  perform,
  busy,
  saved,
}: {
  user: User;
  perform: Perform;
  busy: boolean;
  saved: (p: Pick<User, "displayName" | "avatar">) => void;
}) {
  const [name, setName] = useState(user.displayName),
    [avatar, setAvatar] = useState(user.avatar);
  return (
    <form
      className="profile-editor"
      onSubmit={(e) => {
        e.preventDefault();
        void perform(async () =>
          saved(await api("profile", { displayName: name, avatar })),
        );
      }}
    >
      <div className="profile-preview">
        <Avatar id={avatar} />
        <div>
          <h2>{name.trim() || user.username}</h2>
          <small>Cuenta de acceso: {user.username}</small>
        </div>
      </div>
      <label>
        Nombre visible
        <input
          value={name}
          required
          maxLength={64}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <fieldset>
        <legend>Elige tu avatar</legend>
        <div className="emblem-grid">
          {(Object.keys(emblems) as Emblem[]).map((id) => (
            <label key={id}>
              <input
                type="radio"
                name="avatar"
                checked={id === avatar}
                onChange={() => setAvatar(id)}
              />
              <Avatar id={id} />
              {emblems[id].name}
            </label>
          ))}
        </div>
      </fieldset>
      <button className="primary" disabled={busy || !name.trim()}>
        Guardar perfil
      </button>
    </form>
  );
}
