import token

import requests

url_base = 'http://127.0.0.1:5000/api/'
token = ""

def send_request(url: str, method: str = 'GET', data: dict = None) -> requests.Response:
    response = requests.request(method=method, url=f"{url_base}{url}", json=data, headers={'Authorization': 'Bearer ' + token})
    return response

def create_user(username: str, password: str, email: str):
    res = send_request('user/create', method='POST', data={
        'username': username,
        'email': email,
        'password': password
    })
    return res.status_code

def login_user(email: str, password: str):
    global token
    res = send_request('user/login', method='POST', data={
        'email': email,
        'password': password
    })
    token = res.json()['token']
    return res.status_code



def rate_entry(entry_id: int, rating: int):
    res = send_request(f'entry/{entry_id}/rate', method='PATCH', data={
        'rating': rating,
    })
    return res.status_code

def like_entry(entry_id: int):
    res = send_request(f'entry/{entry_id}/like', method='PATCH')
    return res.status_code

def listened_entry(entry_id: int):
    res = send_request(f'entry/{entry_id}/listen', method='PATCH')
    return res.status_code

def backlog_entry(entry_id: int):
    res = send_request(f'entry/{entry_id}/backlog', method='PATCH')
    return res.status_code


def post_comment(entry_id: int, text: str):
    res = send_request(f'entry/{entry_id}/comments', method='POST', data={
        'text': text,
    })
    return res.status_code

def like_comment(entry_id: int, comment_id: int):
    res = send_request(f'entry/{entry_id}/comments/{comment_id}/like', method='PATCH')
    return res.status_code



def create_list(name: str, description: str):
    res = send_request('list/create', method='POST', data={
        'name': name,
        'description': description
    })
    return res.status_code

def add_to_list(list_id: int, entry_id: int):
    res = send_request(f'list/{list_id}/entry/{entry_id}', method='POST')
    return res.status_code

def like_list(list_id: int):
    res = send_request(f'list/{list_id}/like', method='PATCH')
    return res.status_code



if __name__ == '__main__':

    # user 1 ----------------------------------------------------

    create_user('Karla', '1234', 'karla@gmail.com')
    login_user('karla@gmail.com', '1234')

    rate_entry(193375342, 5)
    post_comment(193375342, "Life changing")

    create_list("I Like", 'Me like these muchhh')
    add_to_list(1, 193375342)
    add_to_list(1, 178306052)

    # user 2 -----------------------------------

    create_user('Lou', 'ridethelightning', 'lou@gmail.com')
    login_user('lou@gmail.com', 'ridethelightning')

    rate_entry(81797, 5)
    rate_entry(97419, 5)
    rate_entry(344801, 4)
    rate_entry(11205422, 4)
    rate_entry(14879699, 3)
    rate_entry(4454921, 3)
    rate_entry(301752, 3)
    rate_entry(1262272, 5)
    rate_entry(7974410, 2)
    rate_entry(707965, 1)
    rate_entry(339677, 3)
    rate_entry(806705391, 2)

    like_entry(81797)
    like_entry(97419)
    like_entry(344801)
    like_entry(11205422)

    listened_entry(81797)
    listened_entry(1434890)
    listened_entry(11591214)
    listened_entry(1262014)

    backlog_entry(81797)
    backlog_entry(1262265)
    backlog_entry(5814031)
    backlog_entry(605977972)

    create_list("Favorites", 'My absolute favorite albums')
    add_to_list(2, 81797)
    add_to_list(2, 97419)
    add_to_list(2, 1262272)
    add_to_list(2, 344801)
    add_to_list(2, 11205422)

    post_comment(2, "i will add more in the future")
    post_comment(1, "only 2 entries?")
    post_comment(1262272, "best album ever")
    post_comment(81797, "their best work, truly iconic")

    like_comment(1, 1)

    like_list(1)

    # user 3 --------------------------------------------------

    create_user('Elio', 'ridethelightning', 'elio@gmail.com')
    login_user('elio@gmail.com', 'ridethelightning')

    rate_entry(84569812, 3)
    rate_entry(764348781, 2)
    rate_entry(309659557, 4)
    rate_entry(744506781, 5)
    rate_entry(302127, 3)
    rate_entry(6018872, 4)
    rate_entry(1202353, 5)
    rate_entry(205514582, 4)
    rate_entry(708675, 5)
    rate_entry(894481382, 3)
    rate_entry(339677, 3)
    rate_entry(941826421, 2)

    like_entry(1202353)
    like_entry(744506781)
    like_entry(708675)
    like_entry(309659557)

    listened_entry(744506781)
    listened_entry(1434890)
    listened_entry(11591214)
    listened_entry(1262014)

    backlog_entry(744506781)
    backlog_entry(1262265)
    backlog_entry(5814031)
    backlog_entry(605977972)

    create_list("Top 5", 'My absolute favorite albums')
    add_to_list(3, 81797)
    add_to_list(3, 1202353)
    add_to_list(3, 1262272)
    add_to_list(3, 1434890)
    add_to_list(3, 11205422)

    post_comment(2, "borrriiinnnggg!")
    post_comment(3, "do you have recommendations?")
    post_comment(1262272, "its old")
    post_comment(744506781, "I love Sleep Token")

    like_comment(1, 1)
    like_comment(2, 6)

    like_list(1)
    like_list(2)
