export const swaggerDocument = {
  "openapi": "3.0.3",
  "info": {
    "title": "Lagerverwaltung API",
    "version": "1.0.0"
  },
  "servers": [
    {
      "url": "/"
    }
  ],
  "tags": [
    {
      "name": "Authentifizierung"
    },
    {
      "name": "Lagermitarbeiter"
    },
    {
      "name": "Produkte"
    },
    {
      "name": "System"
    },
    {
      "name": "Lagerbewegungen"
    }
  ],
  "components": {
    "securitySchemes": {
      "sessionCookie": {
        "type": "apiKey",
        "in": "cookie",
        "name": "lager.sid"
      }
    },
    "schemas": {
      "Message": {
        "type": "object",
        "required": [
          "message"
        ],
        "properties": {
          "message": {
            "type": "string"
          }
        }
      },
      "AccountRequest": {
        "type": "object",
        "required": [
          "lagermitarbeiterVorname",
          "lagermitarbeiterNachname",
          "lagermitarbeiterEmail",
          "lagermitarbeiterPasswort"
        ],
        "properties": {
          "lagermitarbeiterVorname": {
            "type": "string",
            "minLength": 1,
            "maxLength": 255
          },
          "lagermitarbeiterNachname": {
            "type": "string",
            "minLength": 1,
            "maxLength": 255
          },
          "lagermitarbeiterEmail": {
            "type": "string",
            "minLength": 1,
            "maxLength": 255
          },
          "lagermitarbeiterPasswort": {
            "type": "string",
            "writeOnly": true,
            "minLength": 1
          }
        }
      },
      "AccountCreated": {
        "type": "object",
        "required": [
          "message",
          "lagermitarbeiterId"
        ],
        "properties": {
          "message": {
            "type": "string"
          },
          "lagermitarbeiterId": {
            "type": "integer",
            "minimum": 1,
            "maximum": 2147483647
          }
        }
      },
      "Lagermitarbeiter": {
        "type": "object",
        "required": [

          "lagermitarbeiterVorname",
          "lagermitarbeiterNachname",
          "lagermitarbeiterEmail",
          "lagermitarbeiterRolle"
        ],
        "properties": {
          "lagermitarbeiterVorname": {
            "type": "string"
          },
          "lagermitarbeiterNachname": {
            "type": "string"
          },
          "lagermitarbeiterEmail": {
            "type": "string"
          },
          "lagermitarbeiterRolle": {
            "type": "string",
            "enum": [
              "LAGERVERWALTER",
              "LAGERASSISTENT"
            ]
          }
        }
      },
      "LoginRequest": {
        "type": "object",
        "required": [
          "lagermitarbeiterEmail",
          "lagermitarbeiterPasswort"
        ],
        "properties": {
          "lagermitarbeiterEmail": {
            "type": "string",
            "minLength": 1
          },
          "lagermitarbeiterPasswort": {
            "type": "string",
            "minLength": 1,
            "writeOnly": true
          }
        }
      },
      "LoginResponse": {
        "type": "object",
        "required": [
          "message",
          "lagermitarbeiter"
        ],
        "properties": {
          "message": {
            "type": "string"
          },
          "lagermitarbeiter": {
            "$ref": "#/components/schemas/Lagermitarbeiter"
          }
        }
      },
      "ProduktCreate": {
        "type": "object",
        "required": [
          "produktName",
          "produktBeschreibung"
        ],
        "properties": {
          "produktName": {
            "type": "string",
            "minLength": 1
          },
          "produktBeschreibung": {
            "type": "string",
            "minLength": 1
          }
        }
      },
      "ProduktPatch": {
        "type": "object",
        "properties": {
          "produktName": {
            "type": "string",
            "minLength": 1
          },
          "produktBeschreibung": {
            "type": "string",
            "minLength": 1
          }
        },
        "anyOf": [
          {
            "required": [
              "produktName"
            ]
          },
          {
            "required": [
              "produktBeschreibung"
            ]
          }
        ]
      },
      "Produkt": {
        "type": "object",
        "required": [
          "produktId",
          "produktName",
          "produktBeschreibung",
          "produktMenge",
          "erstelltVon"
        ],
        "properties": {
          "produktId": {
            "type": "integer",
            "minimum": 1,
            "maximum": 2147483647
          },
          "produktName": {
            "type": "string",
            "minLength": 1
          },
          "produktBeschreibung": {
            "type": "string",
            "minLength": 1
          },
          "produktMenge": {
            "type": "string",
            "example": "0.000"
          },
          "erstelltVon": {
            "type": "integer",
            "minimum": 1,
            "maximum": 2147483647
          }
        }
      },
      "Warenbewegung": {
        "type": "object",
        "properties": {
          "bewegungId": {
            "type": "integer"
          },
          "produktId": {
            "type": "integer"
          },
          "lagermitarbeiterId": {
            "type": "integer"
          },
          "bewegungTyp": {
            "type": "string",
            "enum": [
              "EINGANG",
              "AUSGANG"
            ]
          },
          "menge": {
            "type": "string",
            "example": "3.000"
          },
          "bewegungsDatum": {
            "type": "string",
            "format": "date-time"
          },
          "bemerkung": {
            "type": "string",
            "nullable": true
          }
        }
      }
    }
  },
  "paths": {
    "/api/ready": {
      "get": {
        "tags": [
          "System"
        ],
        "summary": "Bereitschaft des Backends prüfen",
        "security": [],
        "responses": {
          "200": {
            "description": "PostgreSQL ist erreichbar",
            "content": {
              "application/json": {
                "example": {
                  "status": "ready"
                }
              }
            }
          },
          "503": {
            "description": "PostgreSQL ist nicht erreichbar",
            "content": {
              "application/json": {
                "example": {
                  "status": "not_ready"
                }
              }
            }
          }
        }
      }
    },
    "/": {
      "get": {
        "summary": "Backend prüfen",
        "tags": [
          "System"
        ],
        "security": [],
        "responses": {
          "200": {
            "description": "Backend erreichbar",
            "content": {
              "text/html": {
                "schema": {
                  "type": "string"
                },
                "example": "Hello Wold !"
              }
            }
          },
          "500": {
            "description": "Unerwarteter Server- oder Datenbankfehler. Der aktuelle Express-Standardhandler kann HTML zurückgeben."
          }
        }
      }
    },
    "/api/auth/register": {
      "post": {
        "summary": "Lagerverwalter registrieren",
        "tags": [
          "Authentifizierung"
        ],
        "security": [],
        "responses": {
          "201": {
            "description": "Konto angelegt",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/AccountCreated"
                }
              }
            }
          },
          "400": {
            "description": "Ungültige Eingaben",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Message"
                }
              }
            }
          },
          "409": {
            "description": "Lagermitarbeiter-ID oder E-Mail-Adresse bereits vergeben",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Message"
                }
              }
            }
          },
          "500": {
            "description": "Unerwarteter Server- oder Datenbankfehler. Der aktuelle Express-Standardhandler kann HTML zurückgeben."
          }
        },
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/AccountRequest"
              },
              "example": {
                "lagermitarbeiterVorname": "Test",
                "lagermitarbeiterNachname": "Verwalter",
                "lagermitarbeiterEmail": "swagger.verwalter@example.test",
                "lagermitarbeiterPasswort": "SwaggerTest-2026!"
              }
            }
          }
        }
      }
    },
    "/api/auth/login": {
      "post": {
        "summary": "Anmelden",
        "tags": [
          "Authentifizierung"
        ],
        "security": [],
        "responses": {
          "200": {
            "description": "Anmeldung erfolgreich; der Browser erhält das Sitzungscookie lager.sid.",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/LoginResponse"
                }
              }
            },
            "headers": {
              "Set-Cookie": {
                "schema": {
                  "type": "string"
                }
              }
            }
          },
          "400": {
            "description": "E-Mail-Adresse oder Passwort fehlen",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Message"
                }
              }
            }
          },
          "401": {
            "description": "Ungültige Anmeldedaten",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Message"
                }
              }
            }
          },
          "500": {
            "description": "Unerwarteter Server- oder Datenbankfehler. Der aktuelle Express-Standardhandler kann HTML zurückgeben."
          }
        },
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/LoginRequest"
              },
              "example": {
                "lagermitarbeiterEmail": "swagger.verwalter@example.test",
                "lagermitarbeiterPasswort": "SwaggerTest-2026!"
              }
            }
          }
        }
      }
    },
    "/api/auth/logout": {
      "post": {
        "summary": "Abmelden",
        "tags": [
          "Authentifizierung"
        ],
        "security": [],
        "responses": {
          "200": {
            "description": "Sitzung gelöscht und Cookie entfernt",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Message"
                }
              }
            }
          },
          "500": {
            "description": "Unerwarteter Server- oder Datenbankfehler. Der aktuelle Express-Standardhandler kann HTML zurückgeben."
          }
        }
      }
    },
    "/api/users/assistants": {
      "post": {
        "summary": "Lagerassistent anlegen",
        "tags": [
          "Lagermitarbeiter"
        ],
        "security": [
          {
            "sessionCookie": []
          }
        ],
        "responses": {
          "201": {
            "description": "Assistent angelegt",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/AccountCreated"
                }
              }
            }
          },
          "400": {
            "description": "Ungültige Eingaben",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Message"
                }
              }
            }
          },
          "401": {
            "description": "Nicht angemeldet",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Message"
                }
              }
            }
          },
          "403": {
            "description": "Nur Lagerverwalter erlaubt",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Message"
                }
              }
            }
          },
          "409": {
            "description": "Lagermitarbeiter-ID oder E-Mail-Adresse bereits vergeben",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Message"
                }
              }
            }
          },
          "500": {
            "description": "Unerwarteter Server- oder Datenbankfehler. Der aktuelle Express-Standardhandler kann HTML zurückgeben."
          }
        },
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/AccountRequest"
              },
              "example": {
                "lagermitarbeiterVorname": "Test",
                "lagermitarbeiterNachname": "Assistent",
                "lagermitarbeiterEmail": "swagger.assistent@example.test",
                "lagermitarbeiterPasswort": "SwaggerTest-2026!"
              }
            }
          }
        }
      }
    },
    "/api/products": {
      "post": {
        "summary": "Produkt anlegen",
        "tags": [
          "Produkte"
        ],
        "security": [
          {
            "sessionCookie": []
          }
        ],
        "responses": {
          "201": {
            "description": "Produkt angelegt",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Produkt"
                }
              }
            }
          },
          "400": {
            "description": "Ungültige Produktdaten",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Message"
                }
              }
            }
          },
          "401": {
            "description": "Nicht angemeldet",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Message"
                }
              }
            }
          },
          "403": {
            "description": "Nur Lagerverwalter erlaubt",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Message"
                }
              }
            }
          },
          "409": {
            "description": "Produkt-ID bereits vergeben",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Message"
                }
              }
            }
          },
          "500": {
            "description": "Unerwarteter Server- oder Datenbankfehler. Der aktuelle Express-Standardhandler kann HTML zurückgeben."
          }
        },
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/ProduktCreate"
              },
              "example": {
                "produktName": "Swagger Testprodukt",
                "produktBeschreibung": "Nur für den API-Test"
              }
            }
          }
        }
      },
      "get": {
        "tags": [
          "Produkte"
        ],
        "summary": "Alle Produkte anzeigen",
        "responses": {
          "200": {
            "description": "Erfolgreich abgerufen",
            "content": {
              "application/json": {
                "schema": {
                  "type": "array",
                  "items": {
                    "": "#/components/schemas/Produkt"
                  }
                }
              }
            }
          },
          "500": {
            "description": "Serverfehler",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "error": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/products/{id}": {
      "parameters": [
        {
          "name": "id",
          "in": "path",
          "required": true,
          "schema": {
            "type": "integer",
            "minimum": 1,
            "maximum": 2147483647
          },
          "example": 920001
        }
      ],
      "patch": {
        "summary": "Produktinformationen ändern",
        "tags": [
          "Produkte"
        ],
        "security": [
          {
            "sessionCookie": []
          }
        ],
        "responses": {
          "200": {
            "description": "Produkt aktualisiert",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Message"
                }
              }
            }
          },
          "400": {
            "description": "Ungültige ID oder Eingaben",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Message"
                }
              }
            }
          },
          "401": {
            "description": "Nicht angemeldet",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Message"
                }
              }
            }
          },
          "403": {
            "description": "Nur Lagerverwalter erlaubt",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Message"
                }
              }
            }
          },
          "404": {
            "description": "Produkt nicht gefunden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Message"
                }
              }
            }
          },
          "500": {
            "description": "Unerwarteter Server- oder Datenbankfehler. Der aktuelle Express-Standardhandler kann HTML zurückgeben."
          }
        },
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/ProduktPatch"
              },
              "example": {
                "produktName": "Swagger Testprodukt geändert",
                "produktBeschreibung": "Neues Name",
                'produktMenge': 2

              }
            }
          }
        }
      },
      "delete": {
        "summary": "Produkt löschen",
        "tags": [
          "Produkte"
        ],
        "security": [
          {
            "sessionCookie": []
          }
        ],
        "responses": {
          "204": {
            "description": "Produkt gelöscht; kein Antwortinhalt"
          },
          "400": {
            "description": "Ungültige ID",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Message"
                }
              }
            }
          },
          "401": {
            "description": "Nicht angemeldet",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Message"
                }
              }
            }
          },
          "403": {
            "description": "Nur Lagerverwalter erlaubt",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Message"
                }
              }
            }
          },
          "404": {
            "description": "Produkt nicht gefunden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/Message"
                }
              }
            }
          },
          "500": {
            "description": "Unerwarteter Server- oder Datenbankfehler. Der aktuelle Express-Standardhandler kann HTML zurückgeben."
          }
        }
      },
      "get": {
        "tags": [
          "Produkte"
        ],
        "summary": "Ein Produkt anzeigen",
        "responses": {
          "200": {
            "description": "Erfolgreich abgerufen",
            "content": {
              "application/json": {
                "schema": {
                  "": "#/components/schemas/Produkt"
                }
              }
            }
          },
          "500": {
            "description": "Serverfehler",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "error": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Produkt nicht gefunden",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "error": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/products/search": {
      "get": {
        "tags": [
          "Produkte"
        ],
        "summary": "Produkte nach Namen suchen",
        "responses": {
          "200": {
            "description": "Erfolgreich abgerufen",
            "content": {
              "application/json": {
                "schema": {
                  "type": "array",
                  "items": {
                    "": "#/components/schemas/Produkt"
                  }
                }
              }
            }
          },
          "500": {
            "description": "Serverfehler",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "error": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Kein Treffer oder ungültiger Suchbegriff",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "error": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          }
        },
        "parameters": [
          {
            "name": "name",
            "in": "query",
            "required": true,
            "schema": {
              "type": "string"
            },
            "example": "Karton"
          }
        ]
      }
    },
    "/api/products/{id}/movements": {
      "get": {
        "tags": [
          "Produkte"
        ],
        "summary": "Bewegungen eines Produkts anzeigen",
        "responses": {
          "200": {
            "description": "Erfolgreich abgerufen",
            "content": {
              "application/json": {
                "schema": {
                  "type": "array",
                  "items": {
                    "": "#/components/schemas/Warenbewegung"
                  }
                }
              }
            }
          },
          "500": {
            "description": "Serverfehler",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "error": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          }
        },
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer",
              "minimum": 1
            }
          }
        ]
      }
    },
    "/api/products/{id}/outgoing": {
      "get": {
        "tags": [
          "Produkte"
        ],
        "summary": "Ausgangsmengen pro Tag anzeigen",
        "responses": {
          "200": {
            "description": "Erfolgreich abgerufen",
            "content": {
              "application/json": {
                "schema": {
                  "type": "array",
                  "items": {
                    "type": "object",
                    "properties": {
                      "datum": {
                        "type": "string",
                        "format": "date"
                      },
                      "menge": {
                        "type": "number"
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Serverfehler",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "message": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Ungültige Produkt-ID oder Gruppierung",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "message": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          }
        },
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer",
              "minimum": 1
            }
          },
          {
            "name": "groupBy",
            "in": "query",
            "required": true,
            "schema": {
              "type": "string",
              "enum": [
                "day"
              ]
            },
            "example": "day"
          }
        ]
      }
    },
    "/api/stock/wareneingang": {
      "post": {
        "summary": "Wareneingang buchen",
        "tags": [
          "Lagerbewegungen"
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "produktId",
                  "menge"
                ],
                "properties": {
                  "produktId": {
                    "type": "integer",
                    "minimum": 1
                  },
                  "menge": {
                    "type": "number",
                    "minimum": 0,
                    "exclusiveMinimum": true
                  }
                }
              },
              "example": {
                "produktId": 1,
                "menge": 3
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Bewegung erfasst",
            "content": {
              "application/json": {
                "schema": {
                  "": "#/components/schemas/Warenbewegung"
                }
              }
            }
          },
          "400": {
            "description": "Buchung fehlgeschlagen",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "error": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Serverfehler",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "error": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/stock/warenausgang": {
      "post": {
        "summary": "Warenausgang buchen",
        "tags": [
          "Lagerbewegungen"
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "produktId",
                  "menge"
                ],
                "properties": {
                  "produktId": {
                    "type": "integer",
                    "minimum": 1
                  },
                  "menge": {
                    "type": "number",
                    "minimum": 0,
                    "exclusiveMinimum": true
                  }
                }
              },
              "example": {
                "produktId": 1,
                "menge": 3
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Bewegung erfasst",
            "content": {
              "application/json": {
                "schema": {
                  "": "#/components/schemas/Warenbewegung"
                }
              }
            }
          },
          "400": {
            "description": "Buchung fehlgeschlagen",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "error": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Serverfehler",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "error": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/journal": {
      get: {
        tags: ["Journal"],
        summary: "Alle Events aus MongoDB abrufen",
        responses: {
          200: {
            description: "Events erfolgreich abgerufen",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      eventTyp: { type: "string" },
                      produktId: { type: "integer" },
                      lagermitarbeiterId: { type: "integer" },
                      menge: { type: "number" },
                      zeitpunkt: {
                        type: "string",
                        format: "date-time"
                      }
                    }
                  }
                }
              }
            }
          },
          500: {
            description: "Fehler beim Laden der Events"
          }
        }
      }
    }
  }
};
