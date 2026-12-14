create trigger del3
after delete on voter
for each row
declare
vuser varchar(10);
begin 
select user into vuser from dual;
insert into del_details(v_id,del_date,deleteby)values(:old.v_id,sysdate,vuser);
end;