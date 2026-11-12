"""Read-only live regression checks for anonymous e-commerce access boundaries."""
import os, requests
url=os.environ['SUPABASE_URL']; headers={'apikey':os.environ['SUPABASE_PUBLISHABLE_KEY']}
for table in ['orders','order_items','admin_setup','user_roles','saved_addresses']:
 response=requests.get(f'{url}/rest/v1/{table}',headers=headers,params={'select':'id','limit':'1'})
 assert response.status_code in (401,403), f'{table}: anonymous access was not denied'
 print(f'PASS: anonymous {table} access denied')
response=requests.get(f'{url}/rest/v1/products',headers=headers,params={'select':'publication_status','publication_status':'neq.Published'})
assert response.status_code==200 and response.json()==[], 'Hidden products exposed'
print('PASS: unpublished products hidden')
for function,data in [('has_role',{'_user_id':'11111111-1111-4111-8111-111111111111','_role':'admin'}),('save_product_gallery',{'target_product':'11111111-1111-4111-8111-111111111111','images':[]}),('complete_admin_setup',{'target_user':'11111111-1111-4111-8111-111111111111'})]:
 response=requests.post(f'{url}/rest/v1/rpc/{function}',headers=headers,json=data)
 assert response.status_code in (401,403), f'{function}: anonymous execution not denied'
 print(f'PASS: anonymous {function} execution denied')
