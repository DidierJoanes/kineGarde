-- Flyway migration : create echanges table (PostgreSQL)

CREATE TABLE IF NOT EXISTS echanges (
  id BIGSERIAL PRIMARY KEY,
  weekend_id BIGINT,
  weekend_cible_id BIGINT,
  kine_demandeur_id BIGINT,
  kine_cible_id BIGINT,
  statut VARCHAR(50),
  date_creation DATE DEFAULT CURRENT_DATE,
  CONSTRAINT fk_echange_weekend FOREIGN KEY (weekend_id) REFERENCES weekends(id),
  CONSTRAINT fk_echange_weekend_cible FOREIGN KEY (weekend_cible_id) REFERENCES weekends(id),
  CONSTRAINT fk_echange_kine_demandeur FOREIGN KEY (kine_demandeur_id) REFERENCES kines(id),
  CONSTRAINT fk_echange_kine_cible FOREIGN KEY (kine_cible_id) REFERENCES kines(id)
);
