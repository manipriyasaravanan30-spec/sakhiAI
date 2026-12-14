create function f21(spno in phonebook.phoneno%type)
return varchar
is
vadd varchar(10);
begin
select address into vadd from phonebook where phoneno=spno;
return vadd;
end;
/