-- Base de datos separada para las pruebas (los tests nunca tocan la de desarrollo).
CREATE DATABASE advisor_test OWNER advisor;
-- Base de las pruebas de punta a punta (make test-e2e la crea también si el volumen ya existía).
CREATE DATABASE advisor_e2e OWNER advisor;
