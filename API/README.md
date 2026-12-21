# run server

./API/venv/Scripts/activate
python manage.py runserver_plus --cert-file "C:\Users\Am\certs\localhost.crt" --key-file "C:\Users\Am\certs\localhost.key"

# create admin

python manage.py createsuperuser

# change a password

python manage.py changepassword user8

# open shell

python manage.py shell

# migrate

python manage.py makemigrations  
python manage.py migrate
