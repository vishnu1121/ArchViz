# ArchViz - Project Vision

## Overview

ArchViz is an interactive software architecture exploration tool that automatically analyzes a source code repository and transforms it into a visual, explorable map.

The primary objective of the project is to reduce the time required to understand an unfamiliar codebase. Instead of reading hundreds or thousands of files, developers should be able to visually navigate the project and gradually discover how different parts of the application are connected.

Unlike manually created diagrams that become outdated as the code evolves, ArchViz generates its visualization directly from the repository. Every time a repository is analyzed, the architecture should accurately represent the current state of the project.

ArchViz is intended to become a developer tool that is useful throughout the lifecycle of a software project, from onboarding new developers to planning refactors and understanding legacy systems.

---

# The Problem

Every developer eventually encounters a codebase they do not understand.

This could be:

* joining a new company
* contributing to an open-source project
* returning to an old personal project
* reviewing someone else's implementation
* planning a major refactor

The first few hours—or sometimes days—are usually spent answering questions such as:

* What are the main components of this application?
* Where does execution begin?
* Which modules are responsible for authentication?
* Which files belong to each feature?
* How are services connected?
* Which modules depend on each other?
* What happens if I modify this file?

These questions usually require searching through folders, following imports, reading documentation that may no longer be accurate, and manually building a mental model of the application.

ArchViz exists to automate this process.

Instead of forcing developers to construct the architecture in their heads, ArchViz builds an interactive representation of the system directly from the source code.

---

# Product Philosophy

ArchViz is not a diagram generator.

Its purpose is to create an interactive exploration experience.

The application should feel closer to exploring a city using Google Maps than viewing a static architecture diagram.

Users should never be overwhelmed with information.

Instead, information should be revealed gradually.

At every level, users should see only the amount of detail appropriate for their current view.

Moving deeper into the application should naturally reveal more implementation details.

Moving back out should restore the higher-level architectural perspective.

Understanding software should become an exploration rather than a search.

---

# User Experience

A developer opens ArchViz and selects a local repository.

The repository is analyzed and transformed into an interactive architecture map.

Initially, the developer sees only the highest-level structure of the application.

Rather than displaying every individual file immediately, related components are grouped into logical architectural units.

Examples include:

* frontend
* backend
* shared libraries
* infrastructure
* database layer
* external services

The user can freely navigate around the visualization.

Every component can be selected.

Selecting a component displays additional information about it while maintaining the overall context of the system.

Instead of navigating to different pages, the architecture itself becomes the interface.

Every interaction happens within the visualization.

---

# Progressive Exploration

One of the fundamental ideas behind ArchViz is progressive exploration.

The visualization should expand naturally as users investigate different parts of the system.

For example:

System

↓

Backend

↓

Authentication Module

↓

Services

↓

Authentication Service

↓

Functions

↓

Dependencies

↓

Implementation Details

Each level exposes more detail than the previous one.

Users should always understand where they are within the architecture.

Navigation should feel smooth and intuitive.

---

# Interactive Architecture

The architecture is the primary interface of the application.

Users should be able to:

* zoom
* pan
* search
* filter
* highlight relationships
* expand components
* collapse components
* inspect details

Clicking a component should never simply display text.

Instead, interactions should reveal more of the architecture itself.

The application should encourage curiosity.

Developers should be able to explore the software naturally.

---

# Architecture as a Living Model

Traditional architecture diagrams become outdated because they are maintained manually.

ArchViz should instead treat architecture as a living model generated directly from the repository.

Whenever the repository changes, the architecture should be regenerated to reflect those changes.

The visualization should always represent the actual implementation rather than documentation that may no longer be accurate.

---

# Project Evolution

The project should evolve gradually through multiple stages.

## Version 1

The first version focuses on helping developers understand the overall structure of a repository.

It should answer questions such as:

* What components exist?
* How are they connected?
* Which modules depend on each other?
* What is the overall organization of the project?

The emphasis should be simplicity rather than completeness.

---

## Version 2

The second version transforms the visualization into a true architecture explorer.

Every node becomes expandable.

Users can progressively move from:

System

↓

Subsystem

↓

Module

↓

Package

↓

File

↓

Class

↓

Function

without leaving the visualization.

The architecture unfolds dynamically as users explore deeper into the project.

---

# Beyond V2

This document covers V1 and V2 only. The post-V2 feature roadmap (API/DB/call-flow
analysis, dependency & health metrics, Git-based architecture comparison) and the long-term
vision now live in `.claude/docs/product/beyond-v2.md`.

The guiding principle still holds throughout: **software should be explored, not searched.**
