-- Flyway migration V2: seed 15 kines + 1 coordinateur and 3 desideratas each
-- Compatible PostgreSQL

BEGIN;

-- Insert 15 kines (role = KINE) and 1 coordinateur (role = COORDINATEUR)
INSERT INTO kines (nom, prenom, email, mot_de_passe, nombrewedesires, role, nombreweattribues) VALUES
  ('Dupont', 'Jean', 'jean.dupont@example.com', 'secret1', 2, 'KINE', 0),
  ('Martin', 'Marie', 'marie.martin@example.com', 'secret2', 2, 'KINE', 0),
  ('Bernard', 'Paul', 'paul.bernard@example.com', 'secret3', 2, 'KINE', 0),
  ('Leroy', 'Sophie', 'sophie.leroy@example.com', 'secret4', 2, 'KINE', 0),
  ('Moreau', 'Luc', 'luc.moreau@example.com', 'secret5', 2, 'KINE', 0),
  ('Dubois', 'Claire', 'claire.dubois@example.com', 'secret6', 2, 'KINE', 0),
  ('Lambert', 'Julien', 'julien.lambert@example.com', 'secret7', 2, 'KINE', 0),
  ('Girard', 'Anne', 'anne.girard@example.com', 'secret8', 2, 'KINE', 0),
  ('Fontaine', 'Pierre', 'pierre.fontaine@example.com', 'secret9', 2, 'KINE', 0),
  ('Renault', 'Camille', 'camille.renault@example.com', 'secret10', 2, 'KINE', 0),
  ('Petit', 'Nicolas', 'nicolas.petit@example.com', 'secret11', 2, 'KINE', 0),
  ('Faure', 'Emilie', 'emilie.faure@example.com', 'secret12', 2, 'KINE', 0),
  ('Roussel', 'Thomas', 'thomas.roussel@example.com', 'secret13', 2, 'KINE', 0),
  ('Pons', 'Laura', 'laura.pons@example.com', 'secret14', 2, 'KINE', 0),
  ('Rolland', 'Mathieu', 'mathieu.rolland@example.com', 'secret15', 2, 'KINE', 0),
  ('Bernard', 'Alice', 'alice.bernard@example.com', 'coordsecret', 0, 'COORDINATEUR', 0);

-- Insert 3 desideratas for each kine using subqueries on email to get kine_id
-- Dates are examples; adapt if needed

-- Jean Dupont
INSERT INTO desideratas (kine_id, date_debut, date_fin, disponibilite) VALUES
  ((SELECT id FROM kines WHERE email='jean.dupont@example.com'), '2026-03-06', '2026-03-07', 'INDISPONIBLE'),
  ((SELECT id FROM kines WHERE email='jean.dupont@example.com'), '2026-04-10', '2026-04-11', 'DIFFICILEMENT_DISPONIBLE'),
  ((SELECT id FROM kines WHERE email='jean.dupont@example.com'), '2026-05-15', '2026-05-16', 'DISPONIBLE');

-- Marie Martin
INSERT INTO desideratas (kine_id, date_debut, date_fin, disponibilite) VALUES
  ((SELECT id FROM kines WHERE email='marie.martin@example.com'), '2026-03-13', '2026-03-14', 'INDISPONIBLE'),
  ((SELECT id FROM kines WHERE email='marie.martin@example.com'), '2026-04-17', '2026-04-17', 'DISPONIBLE'),
  ((SELECT id FROM kines WHERE email='marie.martin@example.com'), '2026-05-22', '2026-05-23', 'DIFFICILEMENT_DISPONIBLE');

-- Paul Bernard
INSERT INTO desideratas (kine_id, date_debut, date_fin, disponibilite) VALUES
  ((SELECT id FROM kines WHERE email='paul.bernard@example.com'), '2026-03-20', '2026-03-21', 'DISPONIBLE'),
  ((SELECT id FROM kines WHERE email='paul.bernard@example.com'), '2026-04-24', '2026-04-25', 'INDISPONIBLE'),
  ((SELECT id FROM kines WHERE email='paul.bernard@example.com'), '2026-05-29', '2026-05-30', 'DISPONIBLE');

-- Sophie Leroy
INSERT INTO desideratas (kine_id, date_debut, date_fin, disponibilite) VALUES
  ((SELECT id FROM kines WHERE email='sophie.leroy@example.com'), '2026-03-06', '2026-03-07', 'DIFFICILEMENT_DISPONIBLE'),
  ((SELECT id FROM kines WHERE email='sophie.leroy@example.com'), '2026-04-10', '2026-04-11', 'DISPONIBLE'),
  ((SELECT id FROM kines WHERE email='sophie.leroy@example.com'), '2026-05-15', '2026-05-16', 'INDISPONIBLE');

-- Luc Moreau
INSERT INTO desideratas (kine_id, date_debut, date_fin, disponibilite) VALUES
  ((SELECT id FROM kines WHERE email='luc.moreau@example.com'), '2026-03-13', '2026-03-14', 'DISPONIBLE'),
  ((SELECT id FROM kines WHERE email='luc.moreau@example.com'), '2026-04-17', '2026-04-17', 'DISPONIBLE'),
  ((SELECT id FROM kines WHERE email='luc.moreau@example.com'), '2026-05-22', '2026-05-23', 'INDISPONIBLE');

-- Claire Dubois
INSERT INTO desideratas (kine_id, date_debut, date_fin, disponibilite) VALUES
  ((SELECT id FROM kines WHERE email='claire.dubois@example.com'), '2026-03-20', '2026-03-21', 'INDISPONIBLE'),
  ((SELECT id FROM kines WHERE email='claire.dubois@example.com'), '2026-04-24', '2026-04-25', 'DIFFICILEMENT_DISPONIBLE'),
  ((SELECT id FROM kines WHERE email='claire.dubois@example.com'), '2026-05-29', '2026-05-30', 'DISPONIBLE');

-- Julien Lambert
INSERT INTO desideratas (kine_id, date_debut, date_fin, disponibilite) VALUES
  ((SELECT id FROM kines WHERE email='julien.lambert@example.com'), '2026-03-06', '2026-03-07', 'DISPONIBLE'),
  ((SELECT id FROM kines WHERE email='julien.lambert@example.com'), '2026-04-10', '2026-04-11', 'DISPONIBLE'),
  ((SELECT id FROM kines WHERE email='julien.lambert@example.com'), '2026-05-15', '2026-05-16', 'DIFFICILEMENT_DISPONIBLE');

-- Anne Girard
INSERT INTO desideratas (kine_id, date_debut, date_fin, disponibilite) VALUES
  ((SELECT id FROM kines WHERE email='anne.girard@example.com'), '2026-03-13', '2026-03-14', 'DIFFICILEMENT_DISPONIBLE'),
  ((SELECT id FROM kines WHERE email='anne.girard@example.com'), '2026-04-17', '2026-04-17', 'INDISPONIBLE'),
  ((SELECT id FROM kines WHERE email='anne.girard@example.com'), '2026-05-22', '2026-05-23', 'DISPONIBLE');

-- Pierre Fontaine
INSERT INTO desideratas (kine_id, date_debut, date_fin, disponibilite) VALUES
  ((SELECT id FROM kines WHERE email='pierre.fontaine@example.com'), '2026-03-20', '2026-03-21', 'DISPONIBLE'),
  ((SELECT id FROM kines WHERE email='pierre.fontaine@example.com'), '2026-04-24', '2026-04-25', 'INDISPONIBLE'),
  ((SELECT id FROM kines WHERE email='pierre.fontaine@example.com'), '2026-05-29', '2026-05-30', 'DIFFICILEMENT_DISPONIBLE');

-- Camille Renault
INSERT INTO desideratas (kine_id, date_debut, date_fin, disponibilite) VALUES
  ((SELECT id FROM kines WHERE email='camille.renault@example.com'), '2026-03-06', '2026-03-07', 'INDISPONIBLE'),
  ((SELECT id FROM kines WHERE email='camille.renault@example.com'), '2026-04-10', '2026-04-11', 'DISPONIBLE'),
  ((SELECT id FROM kines WHERE email='camille.renault@example.com'), '2026-05-15', '2026-05-16', 'DISPONIBLE');

-- Nicolas Petit
INSERT INTO desideratas (kine_id, date_debut, date_fin, disponibilite) VALUES
  ((SELECT id FROM kines WHERE email='nicolas.petit@example.com'), '2026-03-13', '2026-03-14', 'DISPONIBLE'),
  ((SELECT id FROM kines WHERE email='nicolas.petit@example.com'), '2026-04-17', '2026-04-17', 'DIFFICILEMENT_DISPONIBLE'),
  ((SELECT id FROM kines WHERE email='nicolas.petit@example.com'), '2026-05-22', '2026-05-23', 'INDISPONIBLE');

-- Emilie Faure
INSERT INTO desideratas (kine_id, date_debut, date_fin, disponibilite) VALUES
  ((SELECT id FROM kines WHERE email='emilie.faure@example.com'), '2026-03-20', '2026-03-21', 'DIFFICILEMENT_DISPONIBLE'),
  ((SELECT id FROM kines WHERE email='emilie.faure@example.com'), '2026-04-24', '2026-04-25', 'DISPONIBLE'),
  ((SELECT id FROM kines WHERE email='emilie.faure@example.com'), '2026-05-29', '2026-05-30', 'INDISPONIBLE');

-- Thomas Roussel
INSERT INTO desideratas (kine_id, date_debut, date_fin, disponibilite) VALUES
  ((SELECT id FROM kines WHERE email='thomas.roussel@example.com'), '2026-03-06', '2026-03-07', 'DISPONIBLE'),
  ((SELECT id FROM kines WHERE email='thomas.roussel@example.com'), '2026-04-10', '2026-04-11', 'INDISPONIBLE'),
  ((SELECT id FROM kines WHERE email='thomas.roussel@example.com'), '2026-05-15', '2026-05-16', 'DIFFICILEMENT_DISPONIBLE');

-- Laura Pons
INSERT INTO desideratas (kine_id, date_debut, date_fin, disponibilite) VALUES
  ((SELECT id FROM kines WHERE email='laura.pons@example.com'), '2026-03-13', '2026-03-14', 'DISPONIBLE'),
  ((SELECT id FROM kines WHERE email='laura.pons@example.com'), '2026-04-17', '2026-04-17', 'DISPONIBLE'),
  ((SELECT id FROM kines WHERE email='laura.pons@example.com'), '2026-05-22', '2026-05-23', 'INDISPONIBLE');

-- Mathieu Rolland
INSERT INTO desideratas (kine_id, date_debut, date_fin, disponibilite) VALUES
  ((SELECT id FROM kines WHERE email='mathieu.rolland@example.com'), '2026-03-20', '2026-03-21', 'INDISPONIBLE'),
  ((SELECT id FROM kines WHERE email='mathieu.rolland@example.com'), '2026-04-24', '2026-04-25', 'DISPONIBLE'),
  ((SELECT id FROM kines WHERE email='mathieu.rolland@example.com'), '2026-05-29', '2026-05-30', 'DIFFICILEMENT_DISPONIBLE');

-- Coordinateur Alice Bernard
INSERT INTO desideratas (kine_id, date_debut, date_fin, disponibilite) VALUES
  ((SELECT id FROM kines WHERE email='alice.bernard@example.com'), '2026-03-06', '2026-03-07', 'DISPONIBLE'),
  ((SELECT id FROM kines WHERE email='alice.bernard@example.com'), '2026-04-10', '2026-04-11', 'DISPONIBLE'),
  ((SELECT id FROM kines WHERE email='alice.bernard@example.com'), '2026-05-15', '2026-05-16', 'INDISPONIBLE');

COMMIT;
