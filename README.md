# README – Frontend Architecture (App.bille)
## 🧩 Présentation générale

Ce projet frontend a été restructuré afin de respecter une architecture claire, maintenable et conforme au cahier de charge.
L’objectif principal était de séparer strictement l’interface utilisateur, la logique métier et les appels HTTP, tout en corrigeant des bugs fonctionnels liés au calendrier.

### L’architecture finale repose sur quatre couches principales :

Pages & Composants React (UI uniquement)

Domain / Modèles métier

Services métier

Services HTTP centralisés

## 🗂️ Architecture globale (Frontend)  

<img width="739" height="594" alt="Screen Shot 29 01 2026 at 08 25" src="https://github.com/user-attachments/assets/edc76c51-2985-4441-ba5d-47affc093ffc" />

## 🧠 Domain – Structure métier (Show / Shift)
### 📌 Objectif

La couche domain représente le modèle métier de l’application, indépendant de l’UI et des appels réseau.

Elle permet :

de centraliser les données

d’appliquer des règles métier

d’éviter la duplication de logique dans les composants React

## 🟦 Show
Show.ts

Classe représentant une soirée (show) avec :

ses informations principales (date, statut, notes…)

ses shifts

ses extra times (ouverture / fermeture)

ses méthodes utilitaires (ex : formatDateLabel())

#### ➡️ Cette classe encapsule les données et leur formatage.

ShowManager.ts

Classe de gestion métier liée aux shows.

### Responsabilités :

Orchestration des actions (chargement d’un show, mise à jour du responsable, extra time…)

Validation des données

Coordination avec les services HTTP

Retour d’objets métier (Show) aux composants

#### 👉 Les composants React n’interagissent jamais directement avec le backend.

## 🟦 Shift
Shift.ts

Représente un shift (créneau horaire) avec :

utilisateur

type

horaires

statut

Cette structure permet une gestion cohérente des shifts dans toute l’application.

## 🔧 Services métier

Les services métier assurent la logique applicative et la communication avec le backend via un module HTTP unique.

### 🟨 shift.service.ts

Service dédié à la gestion des shifts et extra times.

Responsabilités :

Création, modification et suppression des shifts

Préparation des payloads

Appels API liés aux shifts

Gestion des règles métier spécifiques aux horaires

### 🟨 show.service.ts

Service dédié aux shows.

Responsabilités :

Récupération des informations d’une soirée

Mise à jour du responsable

Gestion des états du show

Appels API liés aux shows

## 🌐 Service HTTP centralisé
### 🟥 httpClient.ts

Module unique basé sur Axios.

Fonctions principales :

Centralisation de tous les appels HTTP (GET / POST / PUT / DELETE)

Gestion automatique du token JWT

Intercepteur Axios pour l’authentification

Gestion standardisée des erreurs

➡️ Aucun composant React ne réalise d’appel HTTP direct.

## 🖥️ Pages principales
### 📄 CalendarDetail (calendar-details.tsx)

#### Rôle :

Affichage des informations d’une soirée

Interaction utilisateur (responsable, extra time)

Navigation vers la page d’édition

#### Caractéristiques :

Aucune logique métier

Aucune requête HTTP directe

Utilisation exclusive de ShowManager

### 📄 CalendarUpdate (calendar-update.tsx)

#### Rôle :

Interface d’édition réservée aux administrateurs

Modification des informations du show

Gestion des shifts et extra times

#### Caractéristiques :

Protection par authentification et rôle utilisateur

Chargement des données via services

Composant purement orienté UI

## 🧩 Composants React

Les composants présents dans components/calendar sont :

spécialisés

réutilisables

limités à l’affichage et aux interactions simples

Exemples :

#### StatusZone

#### ResponsableZone

#### ExtraTimeZone

#### ShiftsContainer

#### UpdateShow

#### UpdateExtraTime

## 🔁 Flux de données  
<img width="446" height="270" alt="Screen Shot 29 01 2026 at 08 25 - 2" src="https://github.com/user-attachments/assets/c32ada79-38f6-4a3c-9887-70c88b466842" />

Ce flux garantit :

une séparation claire des responsabilités

une meilleure maintenabilité

une conformité totale avec le cahier de charge

## ✅ Bénéfices de l’architecture mise en place

Code plus lisible et structuré

Logique métier centralisée

Composants React simplifiés

Facilité de maintenance et d’évolution

Architecture prête pour les tests unitaires

Respect strict des bonnes pratiques React

## 🧪 Améliorations futures

Ajout de tests unitaires sur les services et managers

Mise en cache locale des données

Gestion plus fine des rôles côté frontend

Typage plus strict des payloads API
