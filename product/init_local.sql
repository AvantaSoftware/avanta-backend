\set ON_ERROR_STOP on
\getenv app_password POSTGRES_APP_PASSWORD
\getenv migrator_password POSTGRES_MIGRATOR_PASSWORD
\i /opt/avanta-product/000_roles.sql
ALTER ROLE backend_app PASSWORD :'app_password';
ALTER ROLE product_migrator PASSWORD :'migrator_password';
