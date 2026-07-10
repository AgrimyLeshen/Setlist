# Setlist

A project to create a "Letterbox" website for music enjoyer - Review and add backlogs of album, singles and episodes of your favorite bands. Just here to see the opinions of other users?
No problem. You can find discussions under the review sections or selfmade lists in the list tab. Everything for the love of listening to music


# Links:

Miro Board (User Stories/Tasks):
https://miro.com/app/board/uXjVGmKXamI=/?share_link_id=564261931504

Figma Board (Mock-Up and References)
https://www.figma.com/design/oMAZEfK0gJdEiICHVPJCF5/Setlist?node-id=0-1&t=5SzFo4C5fo5oGB94-1


## Requirements

    This project uses React + Tailwind for the Frontend and Flask + SQLalchemy + a Postgres database for the Backend

    - Docker must be installed
    - Node.js must be installed (version 20 or newer recommended)


## Getting started

Backend:

    (Pycharm as recommended IDE)

    1. Install all requirement via 'requirements.txt' 
    2. `docker compose up` (better to start it twice for the database to build without tables missing)

    *Note: The base dataset needs 60s-90s to complete its fetch. Wait till a print of db entries appears in the docker terminal before running
           the docker compose a second time

    3. run `dummy_users.py` for simulation of dummy users and interactions in the database

    !!! Backend must run before the Frontend or no database will load !!!


Frontend:

    1. `npm install`
    2. `npm run dev`
    3. open the localhost on your browser

    *Note: For examples of user interactions and comments in entries, take a look into "Dark Side of the Moon" by Pink Floyd

    *Note: Create an own user account or use the login data from one of the dummy users


## Testing

Backend: 

    - `.\test_with_coverage.ps1` into the terminal will start testing with coverage table


Frontend:

    - `npx vitest run --coverage` into the terminal will start testing with coverage table