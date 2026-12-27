FROM ociocorpcommsnpregistry.azurecr.io/baseimage/node:18.14.2-patch-20230929

# make the 'app' folder the current working directory
WORKDIR /app

# copy 'package.json' and 'yarn.lock' (if available)
COPY package.json yarn.lock ./

# install project dependencies
RUN yarn install --frozen-lockfile

# copy project files and folders to the current working directory (i.e. 'app' folder)
COPY . .

# build app for production with minification
RUN yarn build

EXPOSE 8000

# replace "http-server" with the actual command you use to start your server with yarn
CMD [ "yarn", "run", "http-server" ]

RUN groupadd --gid 10000 jenkins \
  && useradd --uid 10000 --gid jenkins --shell /bin/bash --create-home jenkins \
  && chown -R 10000:10000 -R /app

USER jenkins
