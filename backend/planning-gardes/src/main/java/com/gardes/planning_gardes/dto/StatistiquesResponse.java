package com.gardes.planning_gardes.dto;

import java.util.List;

public class StatistiquesResponse {

    private long totalGardes;
    private List<GardesParKine> gardesParKine;
    private List<RepartitionMensuelle> repartitionMensuelle;
    private EchangesStats echanges;

    public long getTotalGardes() {
        return totalGardes;
    }

    public void setTotalGardes(long totalGardes) {
        this.totalGardes = totalGardes;
    }

    public List<GardesParKine> getGardesParKine() {
        return gardesParKine;
    }

    public void setGardesParKine(List<GardesParKine> gardesParKine) {
        this.gardesParKine = gardesParKine;
    }

    public List<RepartitionMensuelle> getRepartitionMensuelle() {
        return repartitionMensuelle;
    }

    public void setRepartitionMensuelle(List<RepartitionMensuelle> repartitionMensuelle) {
        this.repartitionMensuelle = repartitionMensuelle;
    }

    public EchangesStats getEchanges() {
        return echanges;
    }

    public void setEchanges(EchangesStats echanges) {
        this.echanges = echanges;
    }

    public static class GardesParKine {
        private String nom;
        private long total;

        public GardesParKine() {}

        public GardesParKine(String nom, long total) {
            this.nom = nom;
            this.total = total;
        }

        public String getNom() {
            return nom;
        }

        public void setNom(String nom) {
            this.nom = nom;
        }

        public long getTotal() {
            return total;
        }

        public void setTotal(long total) {
            this.total = total;
        }
    }

    public static class RepartitionMensuelle {
        private String mois;
        private long total;

        public RepartitionMensuelle() {}

        public RepartitionMensuelle(String mois, long total) {
            this.mois = mois;
            this.total = total;
        }

        public String getMois() {
            return mois;
        }

        public void setMois(String mois) {
            this.mois = mois;
        }

        public long getTotal() {
            return total;
        }

        public void setTotal(long total) {
            this.total = total;
        }
    }

    public static class EchangesStats {
        private long total;
        private long acceptes;
        private long refuses;

        public EchangesStats() {}

        public EchangesStats(long total, long acceptes, long refuses) {
            this.total = total;
            this.acceptes = acceptes;
            this.refuses = refuses;
        }

        public long getTotal() {
            return total;
        }

        public void setTotal(long total) {
            this.total = total;
        }

        public long getAcceptes() {
            return acceptes;
        }

        public void setAcceptes(long acceptes) {
            this.acceptes = acceptes;
        }

        public long getRefuses() {
            return refuses;
        }

        public void setRefuses(long refuses) {
            this.refuses = refuses;
        }
    }
}
